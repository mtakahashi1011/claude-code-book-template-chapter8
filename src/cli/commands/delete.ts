import chalk from 'chalk';
import { TaskManager } from '../../services/TaskManager.js';

export async function deleteCommand(id: string): Promise<void> {
  const taskId = parseInt(id, 10);
  if (isNaN(taskId) || taskId <= 0) {
    console.error(chalk.red('Error: IDは1以上の整数で指定してください'));
    process.exit(1);
  }

  const manager = new TaskManager();
  let task;
  try {
    task = await manager.getTask(taskId);
  } catch (err) {
    console.error(chalk.red(`Error: ${(err as Error).message}`));
    process.exit(1);
  }

  const { default: inquirer } = await import('inquirer');
  const { confirmed } = await inquirer.prompt<{ confirmed: boolean }>([
    {
      type: 'confirm',
      name: 'confirmed',
      message: `タスク #${task.id} "${task.title}" を削除しますか？`,
      default: false,
    },
  ]);

  if (!confirmed) {
    console.log('削除をキャンセルしました');
    return;
  }

  await manager.deleteTask(taskId);
  console.log(chalk.green(`✓ タスク #${taskId} を削除しました`));
}
