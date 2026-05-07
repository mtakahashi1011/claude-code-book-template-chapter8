import chalk from 'chalk';
import { TaskManager } from '../../services/TaskManager.js';
import { renderTaskDetail } from '../display/table.js';

export async function showCommand(id: string): Promise<void> {
  const taskId = parseInt(id, 10);
  if (isNaN(taskId) || taskId <= 0) {
    console.error(chalk.red('Error: IDは1以上の整数で指定してください'));
    process.exit(1);
  }

  const manager = new TaskManager();
  try {
    const task = await manager.getTask(taskId);
    console.log(renderTaskDetail(task));
  } catch (err) {
    console.error(chalk.red(`Error: ${(err as Error).message}`));
    process.exit(1);
  }
}
