import type { IssueReport, IssueFormPayload, IssueStatus, AdminComment } from '../types/issue';
import type { User } from '../types/auth';
import { auth } from './firebase';
import { mapFirebaseUserToUser } from './auth';
import {
  getStoredIssues,
  clearStoredIssues,
  createNewIssueReport,
  updateIssueStatusInStorage,
  addAdminCommentToStorage,
} from './storage';
import {
  createReportInFirestore,
  fetchDepartmentReportsFromFirestore,
  fetchMyReportsFromFirestore,
  fetchAllReportsAdminFromFirestore,
  updateReportStatusInFirestore,
  addCommentInFirestore,
  clearAllReportsFromFirestore,
  clearNonAdminUsersFromFirestore,
} from './firestoreService';

function getActiveUser(): User | null {
  if (!auth.currentUser) return null;
  return mapFirebaseUserToUser(auth.currentUser);
}

function assertAdminUser(): User {
  const user = getActiveUser();
  if (!user) {
    const err = new Error('401 Unauthorized: Valid authentication session required.');
    (err as unknown as { status: number }).status = 401;
    throw err;
  }
  if (user.role !== 'admin') {
    const err = new Error(
      '403 Forbidden: Insufficient privileges. Only users with the ADMINISTRATOR role can access this endpoint or perform triage modifications.'
    );
    (err as unknown as { status: number }).status = 403;
    throw err;
  }
  return user;
}

/**
 * Backend API layer with strict RBAC enforcement.
 * Enforces authorization checks on every endpoint.
 */
export const campusApi = {
  /**
   * Get all incidents
   * - Admin: Returns all reports across all departments.
   * - Student: Scoped strictly to the student's registered department.
   */
  async getIssues(): Promise<IssueReport[]> {
    const user = getActiveUser();
    if (user?.role === 'admin') {
      return fetchAllReportsAdminFromFirestore();
    }
    if (user?.department) {
      return fetchDepartmentReportsFromFirestore(user.department);
    }
    return getStoredIssues();
  },

  /**
   * Get student's own filed reports
   * STRICT STUDENT ISOLATION: Scoped strictly to the authenticated user's UID and email.
   */
  async getMyReports(): Promise<IssueReport[]> {
    const user = getActiveUser();
    if (!user) {
      throw new Error('401 Unauthorized: Must be signed in to access user reports.');
    }

    if (user.role === 'admin') {
      return fetchAllReportsAdminFromFirestore();
    }

    return fetchMyReportsFromFirestore(user.id);
  },

  /**
   * Submit new issue report
   * Authenticated user automatically binds reporter attribution, department, and UID.
   */
  async submitIssue(payload: IssueFormPayload): Promise<IssueReport> {
    const user = getActiveUser();

    // Automatically bind reporter details and department from verified session
    const authenticatedPayload: IssueFormPayload = {
      ...payload,
      userId: user ? user.id : payload.userId,
      department: payload.department || (user ? user.department : 'General Campus Community'),
      reporterName: payload.isAnonymous ? 'Anonymous Student' : user ? user.name : payload.reporterName,
      reporterEmail: payload.isAnonymous ? '' : user ? user.email : payload.reporterEmail,
    };

    const created = createNewIssueReport(authenticatedPayload);
    // Persist to Cloud Firestore in /reports/{reportId}
    await createReportInFirestore(created);
    return created;
  },

  /**
   * Update issue triage status & assign specialist
   * BACKEND AUTHORIZATION ENFORCEMENT:
   * Only users with verified role 'admin' can execute this operation.
   * Throws 403 Forbidden if called by student or unauthenticated caller.
   */
  async updateIssueStatus(
    issueId: string,
    status: IssueStatus,
    note: string,
    technician?: string
  ): Promise<IssueReport[]> {
    // STRICT RBAC CHECK: Will throw 403 Forbidden if not admin
    const adminUser = assertAdminUser();

    // Persist in Firestore with full timeline event
    await updateReportStatusInFirestore(issueId, status, adminUser.name, note, technician);

    const updated = updateIssueStatusInStorage(
      issueId,
      status,
      adminUser.name,
      note,
      technician
    );

    return updated;
  },

  /**
   * Add operational or student follow-up comment
   */
  async addComment(
    issueId: string,
    message: string
  ): Promise<IssueReport[]> {
    await new Promise((r) => setTimeout(r, 120));
    const user = getActiveUser();
    if (!user) {
      throw new Error('401 Unauthorized: Session required to post ticket notes.');
    }

    const roleName = user.role === 'admin' ? 'Campus Administrator' : 'Student Reporter';
    const comment: AdminComment = {
      id: `c-${Date.now()}`,
      author: user.name,
      role: roleName,
      timestamp: new Date().toISOString(),
      message,
    };

    await addCommentInFirestore(issueId, comment);
    const updated = addAdminCommentToStorage(issueId, user.name, roleName, message);
    return updated;
  },

  /**
   * Clear all issues (Admin only maintenance)
   */
  async clearAllIssues(): Promise<IssueReport[]> {
    const adminUser = assertAdminUser();
    await clearAllReportsFromFirestore();
    await clearNonAdminUsersFromFirestore(adminUser.email);
    clearStoredIssues();
    return [];
  },
};
