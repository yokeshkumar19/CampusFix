export type IssueStatus = 'submitted' | 'under_review' | 'in_progress' | 'resolved';

export type IssueUrgency = 'low' | 'medium' | 'high' | 'critical';

export type IssueCategory =
  | 'Facilities & Maintenance'
  | 'Electrical & Power'
  | 'Plumbing & Water'
  | 'HVAC & Temperature'
  | 'IT & AV Equipment'
  | 'Safety & Accessibility';

export const DEPARTMENTS = [
  { id: 'CSE', label: 'CSE (Computer Science & Engineering)' },
  { id: 'AIDS', label: 'AIDS (Artificial Intelligence & Data Science)' },
  { id: 'ECE', label: 'ECE (Electronics & Communication Engineering)' },
  { id: 'VLSI', label: 'VLSI (VLSI Design & Technology)' },
  { id: 'BIOTECH', label: 'BIOTECH (Biotechnology)' },
  { id: 'CCE', label: 'CCE (Computer & Communication Engineering)' },
  { id: 'CSBS', label: 'CSBS (Computer Science & Business Systems)' },
] as const;

export type DepartmentCode = (typeof DEPARTMENTS)[number]['id'];

export function normalizeDepartment(dept?: string): string {
  if (!dept) return '';
  const cleaned = dept.trim().toUpperCase();
  if (cleaned.includes('CSE') || cleaned.includes('COMPUTER SCIENCE')) {
    return 'CSE';
  }
  if (cleaned.includes('AIDS') || cleaned.includes('ARTIFICIAL INTELLIGENCE') || cleaned.includes('DATA SCIENCE')) {
    return 'AIDS';
  }
  if (cleaned.includes('ECE') || cleaned.includes('ELECTRONICS')) {
    return 'ECE';
  }
  if (cleaned.includes('VLSI')) {
    return 'VLSI';
  }
  if (cleaned.includes('BIOTECH') || cleaned.includes('BIOTECHNOLOGY')) {
    return 'BIOTECH';
  }
  if (cleaned.includes('CCE') || cleaned.includes('COMMUNICATION ENGINEERING')) {
    return 'CCE';
  }
  if (cleaned.includes('CSBS') || cleaned.includes('BUSINESS SYSTEMS')) {
    return 'CSBS';
  }
  return cleaned;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  status: IssueStatus;
  author: string;
  role: 'Student Reporter' | 'Operations Triage' | 'Facilities Team' | 'Campus Administrator';
  note: string;
}

export interface AdminComment {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  message: string;
  isInternalOnly?: boolean;
}

export interface IssueReport {
  id: string; // e.g. CFX-2026-0001
  userId?: string;
  department?: string;
  title: string;
  category: IssueCategory;
  urgency: IssueUrgency;
  priority?: IssueUrgency;
  building: string;
  floorZone: string;
  specificLocation: string;
  description: string;
  imageUrl?: string;
  status: IssueStatus;
  createdAt: string;
  updatedAt: string;
  reporterName: string;
  reporterEmail: string;
  isAnonymous: boolean;
  timeline: TimelineEvent[];
  adminComments: AdminComment[];
  assignedTechnician?: string;
}

export interface IssueFormPayload {
  title: string;
  category: IssueCategory;
  urgency: IssueUrgency;
  building: string;
  floorZone: string;
  specificLocation: string;
  description: string;
  imageUrl?: string;
  reporterName: string;
  reporterEmail: string;
  isAnonymous: boolean;
  department?: string;
  userId?: string;
}
