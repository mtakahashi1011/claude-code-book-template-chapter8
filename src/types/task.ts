export type TaskStatus = 'open' | 'in_progress' | 'completed' | 'archived';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface StatusChange {
  from: TaskStatus;
  to: TaskStatus;
  changedAt: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  branchName?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusChange[];
  githubIssueNumber?: number;
}

export interface TasksData {
  version: string;
  tasks: Task[];
}
