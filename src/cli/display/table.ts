import Table from 'cli-table3';
import chalk from 'chalk';
import type { Task } from '../../types/task.js';
import { colorizeStatus, colorizePriority, colorizeDueDate } from './colors.js';

export function renderTaskList(tasks: Task[]): string {
  if (tasks.length === 0) {
    return chalk.gray('該当するタスクはありません');
  }

  const table = new Table({
    head: ['ID', 'ステータス', '優先度', 'タイトル', '期限', 'ブランチ'],
    style: { head: ['cyan'] },
    colWidths: [5, 16, 8, 32, 14, 30],
  });

  for (const task of tasks) {
    const branch = task.branchName ? truncate(task.branchName, 28) : '-';
    table.push([
      String(task.id),
      colorizeStatus(task.status),
      colorizePriority(task.priority),
      truncate(task.title, 30),
      colorizeDueDate(task.dueDate),
      branch,
    ]);
  }

  return table.toString();
}

export function renderTaskDetail(task: Task): string {
  const lines: string[] = [
    `タスク #${task.id}: ${task.title}`,
    '─'.repeat(50),
    `ステータス  : ${colorizeStatus(task.status)}`,
    `優先度      : ${colorizePriority(task.priority)}`,
    `期限        : ${colorizeDueDate(task.dueDate)}`,
    `ブランチ    : ${task.branchName ?? '-'}`,
    `作成日時    : ${formatDate(task.createdAt)}`,
    `更新日時    : ${formatDate(task.updatedAt)}`,
  ];

  if (task.description) {
    lines.push('', '説明:', `  ${task.description}`);
  }

  if (task.statusHistory.length > 0) {
    lines.push('', 'ステータス履歴:');
    for (const change of task.statusHistory) {
      lines.push(
        `  ${formatDate(change.changedAt)}  ${change.from} → ${change.to}`
      );
    }
  }

  return lines.join('\n');
}

function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 1) + '…';
}

function formatDate(iso: string): string {
  return iso.replace('T', ' ').slice(0, 16);
}
