import chalk from 'chalk';
import { TaskManager } from '../../services/TaskManager.js';
import { GitManager } from '../../services/GitManager.js';
import { ConfigStorage } from '../../storage/ConfigStorage.js';

export async function startCommand(id: string): Promise<void> {
  const taskId = parseInt(id, 10);
  if (isNaN(taskId) || taskId <= 0) {
    console.error(chalk.red('Error: IDは1以上の整数で指定してください'));
    process.exit(1);
  }

  const gitManager = new GitManager();
  const isGitRepo = await gitManager.isGitRepository();
  if (!isGitRepo) {
    console.error(
      chalk.red(
        'Error: Gitリポジトリが見つかりません。git init を実行してください'
      )
    );
    process.exit(1);
  }

  const taskManager = new TaskManager();
  let task;
  try {
    task = await taskManager.getTask(taskId);
  } catch (err) {
    console.error(chalk.red(`Error: ${(err as Error).message}`));
    process.exit(1);
  }

  const branchName = gitManager.generateBranchName(task.id, task.title);
  const exists = await gitManager.branchExists(branchName);

  if (exists) {
    const { default: inquirer } = await import('inquirer');
    const { confirmed } = await inquirer.prompt<{ confirmed: boolean }>([
      {
        type: 'confirm',
        name: 'confirmed',
        message: `ブランチ ${branchName} は既に存在します。切り替えますか？`,
        default: true,
      },
    ]);
    if (!confirmed) {
      console.log('キャンセルしました');
      return;
    }
    await gitManager.checkoutBranch(branchName);
  } else {
    await gitManager.createBranch(task.id, task.title);
  }

  const updatedTask = await taskManager.startTask(taskId, branchName);

  const configStorage = new ConfigStorage();
  const config = await configStorage.load();
  await configStorage.save({ ...config, currentTaskId: taskId });

  console.log(
    chalk.green(
      `✓ ブランチ ${branchName} を作成し、タスク #${updatedTask.id} "${updatedTask.title}" を開始しました`
    )
  );
}
