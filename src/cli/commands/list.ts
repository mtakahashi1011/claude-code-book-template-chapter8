import chalk from 'chalk';
import { TaskManager } from '../../services/TaskManager.js';
import { renderTaskList } from '../display/table.js';
import type { TaskStatus } from '../../types/task.js';
import type { TaskFilter } from '../../types/input.js';

const VALID_STATUSES: TaskStatus[] = [
  'open',
  'in_progress',
  'completed',
  'archived',
];

interface ListOptions {
  status?: string;
  all?: boolean;
  sort?: string;
}

export async function listCommand(options: ListOptions): Promise<void> {
  const filter: TaskFilter = {};

  if (options.all) {
    filter.status = 'all';
  } else if (options.status) {
    if (!VALID_STATUSES.includes(options.status as TaskStatus)) {
      console.error(
        chalk.red(
          `Error: ステータスは ${VALID_STATUSES.join(' | ')} のいずれかを指定してください`
        )
      );
      process.exit(1);
    }
    filter.status = options.status as TaskStatus;
  }

  if (options.sort) {
    filter.sortBy = options.sort as TaskFilter['sortBy'];
  }

  const manager = new TaskManager();
  const tasks = await manager.listTasks(filter);
  console.log(renderTaskList(tasks));
}
