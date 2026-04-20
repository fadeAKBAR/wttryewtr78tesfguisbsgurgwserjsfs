export interface Student {
  id: string;
  name: string;
  joinedAt: number;
}

export interface ActivityLog {
  id: string;
  studentName: string;
  studentId: string;
  type: string; // 'INFO' | 'WARNING' | 'DANGER'
  message: string;
  timestamp: number;
}
