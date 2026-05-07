import chalk from 'chalk';
import { ConfigStorage } from '../../storage/ConfigStorage.js';
import { TaskManager } from '../../services/TaskManager.js';
import { renderTaskDetail } from '../display/table.js';

export async function currentCommand(): Promise<void> {
  const configStorage = new ConfigStorage();
  const config = await configStorage.load();

  if (!config.currentTaskId) {
    console.log(chalk.gray('現在作業中のタスクはありません'));
    return;
  }

  const manager = new TaskManager();
  try {
    const task = await manager.getTask(config.currentTaskId);
    console.log(renderTaskDetail(task));
  } catch (err) {
    console.error(chalk.red(`Error: ${(err as Error).message}`));
    process.exit(1);
  }
}
