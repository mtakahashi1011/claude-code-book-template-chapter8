import chalk from 'chalk';
import { TaskManager } from '../../services/TaskManager.js';

export async function archiveCommand(id: string): Promise<void> {
  const taskId = parseInt(id, 10);
  if (isNaN(taskId) || taskId <= 0) {
    console.error(chalk.red('Error: IDは1以上の整数で指定してください'));
    process.exit(1);
  }

  const manager = new TaskManager();
  try {
    await manager.getTask(taskId);
  } catch (err) {
    console.error(chalk.red(`Error: ${(err as Error).message}`));
    process.exit(1);
  }

  const updatedTask = await manager.changeStatus(taskId, 'archived');
  console.log(
    chalk.green(
      `✓ タスク #${updatedTask.id} "${updatedTask.title}" をアーカイブしました`
    )
  );
}
