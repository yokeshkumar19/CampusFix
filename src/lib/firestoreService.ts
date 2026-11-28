import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  updateDoc,
  onSnapshot,
  arrayUnion,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { IssueReport, IssueStatus, TimelineEvent, AdminComment } from '../types/issue';
import type { User } from '../types/auth';
import type { ReportFormVariant } from '../types/flagsmith';
import {
  getStoredIssues,
  saveStoredIssues,
} from './storage';

// Local storage key for offline experiment analytics cache
const ANALYTICS_CACHE_KEY = 'campusfix_experiment_events_cache';

export interface ExperimentEventRecord {
  id?: string;
  userId: string;
  eventType: 'form_viewed' | 'report_submitted';
  experimentName: 'report_form_variant';
  variant: ReportFormVariant;
  timestamp: string;
}

export interface VariantAnalytics {
  views: number;
  submissions: number;
  conversionRate: number; // Percentage 0 - 100
}

export interface ExperimentSummary {
  experimentName: string;
  variantA: VariantAnalytics;
  variantB: VariantAnalytics;
  totalEvents: number;
  isRealData: boolean;
}

/**
 * Saves user profile document in Firestore (/users/{uid})
 */
export async function saveUserProfileInFirestore(user: User): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const userRef = doc(db, 'users', user.id);
    await setDoc(
      userRef,
      {
        uid: user.id,
        name: user.name,
        email: user.email,
        department: user.department,
        role: user.role,
        createdAt: user.createdAt || new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('[Firestore] Failed to persist user profile in Firestore:', err);
  }
}

/**
 * Fetches user profile document from Firestore (/users/{uid})
 */
export async function fetchUserProfileFromFirestore(uid: string): Promise<Partial<User> | null> {
  if (!isFirebaseConfigured) return null;
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as Partial<User>;
    }
    return null;
  } catch (err) {
    console.warn('[Firestore] Failed to read user profile from Firestore:', err);
    return null;
  }
}

/**
 * Creates incident report in Firestore (/reports/{reportId})
 */
export async function createReportInFirestore(report: IssueReport): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const reportRef = doc(db, 'reports', report.id);
    await setDoc(reportRef, {
      ...report,
      priority: report.urgency, // Sync urgency and priority
      createdAt: report.createdAt || new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('[Firestore] Failed to persist report in Firestore, using storage cache:', err);
  }
}

/**
 * Subscribes to real-time updates for reports from Firestore
 */
export function subscribeToReportsFromFirestore(
  onUpdate: (reports: IssueReport[]) => void
): () => void {
  if (!isFirebaseConfigured) {
    return () => {};
  }
  try {
    const reportsRef = collection(db, 'reports');
    const unsubscribe = onSnapshot(
      reportsRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const remoteReports = snapshot.docs.map((docSnap) => docSnap.data() as IssueReport);
          saveStoredIssues(remoteReports);
          onUpdate(remoteReports);
        } else {
          onUpdate([]);
        }
      },
      (error) => {
        console.warn('[Firestore] Reports snapshot error:', error);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn('[Firestore] Could not attach reports snapshot listener:', err);
    return () => {};
  }
}

/**
 * Fetches reports by department for students (Firestore Query)
 */
export async function fetchDepartmentReportsFromFirestore(department: string): Promise<IssueReport[]> {
  if (!isFirebaseConfigured) return getStoredIssues();
  try {
    const q = query(collection(db, 'reports'), where('department', '==', department));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const remote = snap.docs.map((d) => d.data() as IssueReport);
      saveStoredIssues(remote);
      return remote;
    }
    return getStoredIssues();
  } catch (err) {
    console.warn('[Firestore] Department query failed or denied, using local cache:', err);
    return getStoredIssues();
  }
}

/**
 * Fetches reports filed by a specific user (My Reports)
 */
export async function fetchMyReportsFromFirestore(userId: string): Promise<IssueReport[]> {
  if (!isFirebaseConfigured) {
    const all = getStoredIssues();
    return all.filter((i) => i.userId === userId);
  }
  try {
    const q = query(collection(db, 'reports'), where('userId', '==', userId));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs.map((d) => d.data() as IssueReport);
    }
    const all = getStoredIssues();
    return all.filter((i) => i.userId === userId);
  } catch (err) {
    console.warn('[Firestore] MyReports query failed, using local cache:', err);
    const all = getStoredIssues();
    return all.filter((i) => i.userId === userId);
  }
}

/**
 * Fetches all reports across campus for administrators
 */
export async function fetchAllReportsAdminFromFirestore(): Promise<IssueReport[]> {
  if (!isFirebaseConfigured) return getStoredIssues();
  try {
    const snap = await getDocs(collection(db, 'reports'));
    if (!snap.empty) {
      const remote = snap.docs.map((d) => d.data() as IssueReport);
      saveStoredIssues(remote);
      return remote;
    }
    return getStoredIssues();
  } catch (err) {
    console.warn('[Firestore] Admin all reports query failed, using local cache:', err);
    return getStoredIssues();
  }
}

/**
 * Updates status and triage details in Firestore with audit log timeline event
 */
export async function updateReportStatusInFirestore(
  reportId: string,
  newStatus: IssueStatus,
  authorName: string = 'Campus Operations',
  noteText?: string,
  technicianName?: string
): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const reportRef = doc(db, 'reports', reportId);
    const now = new Date().toISOString();
    const finalNote = noteText?.trim() || `Status transitioned to ${newStatus.replace('_', ' ')}.`;
    const timelineEvent: TimelineEvent = {
      id: `t-${Date.now()}`,
      timestamp: now,
      status: newStatus,
      author: authorName,
      role: 'Operations Triage',
      note: finalNote,
    };

    await updateDoc(reportRef, {
      status: newStatus,
      assignedTechnician: technicianName !== undefined ? technicianName : null,
      latestResolutionNote: finalNote,
      timeline: arrayUnion(timelineEvent),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('[Firestore] Failed to update report status in Firestore:', err);
  }
}

/**
 * Appends admin or user comment to Firestore document
 */
export async function addCommentInFirestore(
  reportId: string,
  comment: AdminComment
): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const reportRef = doc(db, 'reports', reportId);
    await updateDoc(reportRef, {
      adminComments: arrayUnion(comment),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('[Firestore] Failed to add comment in Firestore:', err);
  }
}

/**
 * Deletes all reports from Firestore (Admin only)
 */
export async function clearAllReportsFromFirestore(): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const snap = await getDocs(collection(db, 'reports'));
    const deletePromises = snap.docs.map((docSnap) => deleteDoc(doc(db, 'reports', docSnap.id)));
    await Promise.all(deletePromises);
    console.log(`[Firestore] Purged ${snap.size} reports from Firestore.`);
  } catch (err) {
    console.warn('[Firestore] Failed to delete reports from Firestore:', err);
  }
}

/**
 * Deletes all non-admin user documents from Firestore (Admin only)
 */
export async function clearNonAdminUsersFromFirestore(adminEmail: string): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const snap = await getDocs(collection(db, 'users'));
    const deletePromises = snap.docs
      .filter((docSnap) => {
        const data = docSnap.data();
        return data.email?.toLowerCase() !== adminEmail.toLowerCase() && data.role !== 'admin';
      })
      .map((docSnap) => deleteDoc(doc(db, 'users', docSnap.id)));
    await Promise.all(deletePromises);
    console.log(`[Firestore] Purged ${deletePromises.length} non-admin user records from Firestore.`);
  } catch (err) {
    console.warn('[Firestore] Failed to delete non-admin user documents:', err);
  }
}

/**
 * Logs experiment event to /experiment_events/{eventId} in Firestore
 */
export async function logExperimentTelemetry(
  userId: string,
  eventType: 'form_viewed' | 'report_submitted',
  variant: ReportFormVariant
): Promise<void> {
  const eventId = `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const record: ExperimentEventRecord = {
    id: eventId,
    userId,
    eventType,
    experimentName: 'report_form_variant',
    variant,
    timestamp: new Date().toISOString(),
  };

  // Local persistent cache for offline resilience and immediate UI updates
  try {
    const raw = localStorage.getItem(ANALYTICS_CACHE_KEY);
    const list: ExperimentEventRecord[] = raw ? JSON.parse(raw) : [];
    list.push(record);
    localStorage.setItem(ANALYTICS_CACHE_KEY, JSON.stringify(list));
  } catch {
    // Ignore cache error
  }

  // Write directly to Firestore collection /experiment_events/{eventId}
  if (!isFirebaseConfigured) return;
  try {
    const eventRef = doc(db, 'experiment_events', eventId);
    await setDoc(eventRef, {
      ...record,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('[Firestore] Failed to write experiment event to Firestore:', err);
  }
}

/**
 * Calculates conversion metrics for the report_form_variant experiment
 * Conversion Rate = Successful Submissions / Form Exposures * 100
 */
export async function fetchExperimentAnalytics(): Promise<ExperimentSummary> {
  let events: ExperimentEventRecord[] = [];
  let isReal = false;

  // Try reading real events from Firestore if available
  if (isFirebaseConfigured) {
    try {
      const snap = await getDocs(collection(db, 'experiment_events'));
      if (!snap.empty) {
        events = snap.docs.map((d) => d.data() as ExperimentEventRecord);
        isReal = true;
      }
    } catch {
      // Fallback to local cache if Firestore read fails
    }
  }

  // If no Firestore events, read from local session cache
  if (events.length === 0) {
    try {
      const raw = localStorage.getItem(ANALYTICS_CACHE_KEY);
      if (raw) {
        events = JSON.parse(raw);
        isReal = events.length > 0;
      }
    } catch {
      events = [];
    }
  }

  const aViews = events.filter((e) => (e.variant === 'A' || (e.variant as string) === 'version_a') && e.eventType === 'form_viewed').length;
  const aSubmissions = events.filter((e) => (e.variant === 'A' || (e.variant as string) === 'version_a') && e.eventType === 'report_submitted').length;
  const aRate = aViews > 0 ? (aSubmissions / aViews) * 100 : 0;

  const bViews = events.filter((e) => (e.variant === 'B' || (e.variant as string) === 'version_b') && e.eventType === 'form_viewed').length;
  const bSubmissions = events.filter((e) => (e.variant === 'B' || (e.variant as string) === 'version_b') && e.eventType === 'report_submitted').length;
  const bRate = bViews > 0 ? (bSubmissions / bViews) * 100 : 0;

  return {
    experimentName: 'report_form_variant',
    variantA: {
      views: aViews,
      submissions: aSubmissions,
      conversionRate: Math.round(aRate * 10) / 10,
    },
    variantB: {
      views: bViews,
      submissions: bSubmissions,
      conversionRate: Math.round(bRate * 10) / 10,
    },
    totalEvents: events.length,
    isRealData: isReal,
  };
}
