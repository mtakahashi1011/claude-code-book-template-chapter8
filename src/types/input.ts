import type { TaskStatus, TaskPriority } from './task.js';

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
  branchName?: string;
}

export interface TaskFilter {
  status?: TaskStatus | 'all';
  sortBy?: 'id' | 'priority' | 'dueDate' | 'createdAt';
}
