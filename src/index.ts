#!/usr/bin/env node
import { Command } from 'commander';
import { addCommand } from './cli/commands/add.js';
import { listCommand } from './cli/commands/list.js';
import { showCommand } from './cli/commands/show.js';
import { deleteCommand } from './cli/commands/delete.js';
import { startCommand } from './cli/commands/start.js';
import { doneCommand } from './cli/commands/done.js';
import { archiveCommand } from './cli/commands/archive.js';
import { currentCommand } from './cli/commands/current.js';

const program = new Command();

program
  .name('task')
  .description('Gitと一体化した開発者向けタスク管理CLIツール')
  .version('0.1.0');

program
  .command('add <title>')
  .description('新しいタスクを作成する')
  .option('-p, --priority <priority>', '優先度 (high|medium|low)')
  .option('-d, --due <date>', '期限 (YYYY-MM-DD)')
  .option('--description <text>', 'タスクの詳細説明')
  .action((title: string, options) => addCommand(title, options));

program
  .command('list')
  .description('タスク一覧を表示する')
  .option(
    '-s, --status <status>',
    '表示するステータス (open|in_progress|completed|archived)'
  )
  .option('-a, --all', '全ステータスのタスクを表示')
  .option('--sort <field>', 'ソート順 (id|priority|dueDate|createdAt)')
  .action((options) => listCommand(options));

program
  .command('show <id>')
  .description('タスクの詳細を表示する')
  .action((id: string) => showCommand(id));

program
  .command('delete <id>')
  .description('タスクを削除する（確認プロンプトあり）')
  .action((id: string) => deleteCommand(id));

program
  .command('start <id>')
  .description('タスクを開始し、Gitブランチを自動作成する')
  .action((id: string) => startCommand(id));

program
  .command('done <id>')
  .description('タスクを完了状態にする')
  .action((id: string) => doneCommand(id));

program
  .command('archive <id>')
  .description('タスクをアーカイブする')
  .action((id: string) => archiveCommand(id));

program
  .command('current')
  .description('現在作業中のタスクを表示する')
  .action(() => currentCommand());

program.parse(process.argv);
