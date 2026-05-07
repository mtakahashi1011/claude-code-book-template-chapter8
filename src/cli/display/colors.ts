import chalk from 'chalk';
import type { TaskStatus, TaskPriority } from '../../types/task.js';

export const STATUS_MARK: Record<TaskStatus, string> = {
  open: '○',
  in_progress: '●',
  completed: '✓',
  archived: '-',
};

export const STATUS_LABEL: Record<TaskStatus, string> = {
  open: '未着手',
  in_progress: '作業中',
  completed: '完了',
  archived: 'アーカイブ',
};

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  high: '高',
  medium: '中',
  low: '低',
};

export function colorizeStatus(status: TaskStatus): string {
  const text = `${STATUS_MARK[status]} ${STATUS_LABEL[status]}`;
  switch (status) {
    case 'open':
      return text;
    case 'in_progress':
      return chalk.yellow(text);
    case 'completed':
      return chalk.green(text);
    case 'archived':
      return chalk.gray(text);
  }
}

export function colorizePriority(priority: TaskPriority): string {
  const label = PRIORITY_LABEL[priority];
  switch (priority) {
    case 'high':
      return chalk.red(label);
    case 'medium':
      return chalk.yellow(label);
    case 'low':
      return chalk.blue(label);
  }
}

export function colorizeDueDate(dueDate: string | undefined): string {
  if (!dueDate) return '-';
  const today = new Date().toISOString().slice(0, 10);
  if (dueDate < today) return chalk.red(`❌ ${dueDate}`);
  if (dueDate === today) return chalk.yellow(`⚠️  ${dueDate}`);
  return dueDate;
}
