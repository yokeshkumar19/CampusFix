import type { IssueReport, IssueFormPayload, IssueStatus } from '../types/issue';

const STORAGE_KEY = 'campusfix_incident_reports_v3';

// One-time cleanup of legacy demo & test incident storages
try {
  localStorage.removeItem('campusfix_incident_reports_v2');
  localStorage.removeItem('campusfix_incident_reports_v1');
  localStorage.removeItem('campusfix_incident_reports');
  localStorage.removeItem('campusfix_experiment_events_cache');
} catch {
  // Ignore in SSR / node environments
}

// Clean storage initialized for production deployment

export function getStoredIssues(): IssueReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: IssueReport[] = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed;
  } catch (err) {
    console.error('Failed to read from localStorage', err);
    return [];
  }
}

export function clearStoredIssues(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('campusfix_incident_reports_v2');
    localStorage.removeItem('campusfix_experiment_events_cache');
    saveStoredIssues([]);
  } catch (err) {
    console.error('Failed to clear stored issues', err);
  }
}

export function saveStoredIssues(issues: IssueReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
  } catch (err) {
    console.error('Failed to save to localStorage', err);
  }
}

export function createNewIssueReport(payload: IssueFormPayload): IssueReport {
  const currentIssues = getStoredIssues();
  const year = new Date().getFullYear();
  const nextNum = (currentIssues.length + 1).toString().padStart(4, '0');
  const newId = `CFX-${year}-${nextNum}`;
  const now = new Date().toISOString();

  const newReport: IssueReport = {
    id: newId,
    title: payload.title.trim(),
    department: payload.department || 'Computer Science & Engineering',
    category: payload.category,
    urgency: payload.urgency,
    building: payload.building,
    floorZone: payload.floorZone,
    specificLocation: payload.specificLocation.trim(),
    description: payload.description.trim(),
    imageUrl: payload.imageUrl,
    status: 'submitted',
    createdAt: now,
    updatedAt: now,
    reporterName: payload.isAnonymous ? 'Anonymous Student' : payload.reporterName.trim(),
    reporterEmail: payload.isAnonymous ? '' : payload.reporterEmail.trim(),
    isAnonymous: payload.isAnonymous,
    timeline: [
      {
        id: `t-${Date.now()}`,
        timestamp: now,
        status: 'submitted',
        author: payload.isAnonymous ? 'Anonymous Student' : payload.reporterName.trim(),
        role: 'Student Reporter',
        note: 'Issue officially submitted and queued for Facilities Operations triage.',
      },
    ],
    adminComments: [],
  };

  const updated = [newReport, ...currentIssues];
  saveStoredIssues(updated);
  return newReport;
}

export function updateIssueStatusInStorage(
  issueId: string,
  newStatus: IssueStatus,
  authorName: string,
  noteText: string,
  technicianName?: string
): IssueReport[] {
  const issues = getStoredIssues();
  const now = new Date().toISOString();

  const updated = issues.map((item) => {
    if (item.id !== issueId) return item;

    const timelineEvent = {
      id: `t-${Date.now()}`,
      timestamp: now,
      status: newStatus,
      author: authorName,
      role: 'Operations Triage' as const,
      note: noteText || `Status transitioned to ${newStatus.replace('_', ' ')}.`,
    };

    return {
      ...item,
      status: newStatus,
      updatedAt: now,
      assignedTechnician: technicianName !== undefined ? technicianName : item.assignedTechnician,
      timeline: [...item.timeline, timelineEvent],
    };
  });

  saveStoredIssues(updated);
  return updated;
}

export function addAdminCommentToStorage(
  issueId: string,
  authorName: string,
  authorRole: string,
  messageText: string
): IssueReport[] {
  const issues = getStoredIssues();
  const now = new Date().toISOString();

  const updated = issues.map((item) => {
    if (item.id !== issueId) return item;

    const comment = {
      id: `c-${Date.now()}`,
      author: authorName,
      role: authorRole,
      timestamp: now,
      message: messageText.trim(),
    };

    return {
      ...item,
      updatedAt: now,
      adminComments: [...item.adminComments, comment],
    };
  });

  saveStoredIssues(updated);
  return updated;
}
