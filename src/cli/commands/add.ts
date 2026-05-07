import chalk from 'chalk';
import { TaskManager } from '../../services/TaskManager.js';
import type { TaskPriority } from '../../types/task.js';

interface AddOptions {
  priority?: string;
  due?: string;
  description?: string;
}

export async function addCommand(
  title: string,
  options: AddOptions
): Promise<void> {
  if (!title || title.trim().length === 0) {
    console.error(chalk.red('Error: タイトルは1文字以上で入力してください'));
    process.exit(1);
  }
  if (title.trim().length > 200) {
    console.error(chalk.red('Error: タイトルは1〜200文字で入力してください'));
    process.exit(1);
  }

  const validPriorities: TaskPriority[] = ['high', 'medium', 'low'];
  if (
    options.priority &&
    !validPriorities.includes(options.priority as TaskPriority)
  ) {
    console.error(
      chalk.red(
        'Error: 優先度は high / medium / low のいずれかを指定してください'
      )
    );
    process.exit(1);
  }

  if (options.due && !/^\d{4}-\d{2}-\d{2}$/.test(options.due)) {
    console.error(chalk.red('Error: 期限は YYYY-MM-DD 形式で入力してください'));
    process.exit(1);
  }

  const manager = new TaskManager();
  const task = await manager.createTask({
    title: title.trim(),
    description: options.description,
    priority: options.priority as TaskPriority | undefined,
    dueDate: options.due,
  });

  console.log(
    chalk.green(`✓ タスク #${task.id} を作成しました: ${task.title}`)
  );
}
