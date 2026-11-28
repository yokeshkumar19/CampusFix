import React, { createContext, useContext, useState, useEffect } from 'react';
import type { IssueReport, IssueFormPayload, IssueStatus, IssueCategory } from '../types/issue';
import type { UserRole } from '../types/auth';
import { useAuth } from './AuthContext';
import { campusApi } from '../lib/api';
import { getStoredIssues } from '../lib/storage';
import { subscribeToReportsFromFirestore } from '../lib/firestoreService';

interface IssueContextValue {
  issues: IssueReport[];
  myReports: IssueReport[];
  userRole: UserRole;
  submitIssue: (payload: IssueFormPayload) => Promise<IssueReport>;
  updateStatus: (
    issueId: string,
    status: IssueStatus,
    note: string,
    technician?: string
  ) => Promise<void>;
  addComment: (issueId: string, author: string, role: string, message: string) => Promise<void>;
  getIssueById: (id: string) => IssueReport | undefined;
  clearAllIssues?: () => Promise<void>;
  // Common filtering
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: IssueCategory | 'all';
  setSelectedCategory: (cat: IssueCategory | 'all') => void;
  selectedStatus: IssueStatus | 'all';
  setSelectedStatus: (status: IssueStatus | 'all') => void;
  selectedBuilding: string | 'all';
  setSelectedBuilding: (bldg: string | 'all') => void;
}

const IssueContext = createContext<IssueContextValue | undefined>(undefined);

export const IssueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  // Authoritative user role from verified Firebase session
  const userRole: UserRole = user?.role || 'student';

  const [issues, setIssues] = useState<IssueReport[]>(() => getStoredIssues());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<IssueStatus | 'all'>('all');
  const [selectedBuilding, setSelectedBuilding] = useState<string | 'all'>('all');

  // Real-time synchronization across all devices and accounts
  useEffect(() => {
    const unsubscribe = subscribeToReportsFromFirestore((remoteReports) => {
      setIssues(remoteReports);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Compute strictly the current user's submitted reports
  const myReports = React.useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin') {
      return issues; // Administrators have oversight of all work orders
    }
    const userEmail = user.email.toLowerCase();
    return issues.filter((i) => i.reporterEmail.toLowerCase() === userEmail);
  }, [issues, user]);

  const submitIssue = async (payload: IssueFormPayload): Promise<IssueReport> => {
    const created = await campusApi.submitIssue(payload);
    setIssues(getStoredIssues());
    return created;
  };

  const updateStatus = async (
    issueId: string,
    status: IssueStatus,
    note: string,
    technician?: string
  ) => {
    // campusApi enforces assertAdminUser(); will reject with 403 if unauthorized
    const updated = await campusApi.updateIssueStatus(
      issueId,
      status,
      note,
      technician
    );
    setIssues(updated);
  };

  const addComment = async (issueId: string, _author: string, _role: string, message: string) => {
    const updated = await campusApi.addComment(issueId, message);
    setIssues(updated);
  };

  const getIssueById = (id: string): IssueReport | undefined => {
    return issues.find((item) => item.id.toLowerCase() === id.toLowerCase());
  };

  const clearAllIssues = async () => {
    const cleared = await campusApi.clearAllIssues();
    setIssues(cleared);
  };

  const value: IssueContextValue = {
    issues,
    myReports,
    userRole,
    submitIssue,
    updateStatus,
    addComment,
    getIssueById,
    clearAllIssues,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    selectedBuilding,
    setSelectedBuilding,
  };

  return <IssueContext.Provider value={value}>{children}</IssueContext.Provider>;
};

export const useIssues = (): IssueContextValue => {
  const context = useContext(IssueContext);
  if (!context) {
    throw new Error('useIssues must be used within an IssueProvider');
  }
  return context;
};
