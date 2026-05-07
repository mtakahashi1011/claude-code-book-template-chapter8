import fs from 'fs';
import path from 'path';
import type { Task, TasksData } from '../types/task.js';

const TASK_DIR = '.task';
const TASKS_FILE = path.join(TASK_DIR, 'tasks.json');
const BACKUP_DIR = path.join(TASK_DIR, 'backups');
const MAX_BACKUP_COUNT = 10;
const INITIAL_DATA: TasksData = { version: '1', tasks: [] };

export class FileStorage {
  private taskDir: string;
  private tasksFile: string;
  private backupDir: string;

  constructor(baseDir: string = process.cwd()) {
    this.taskDir = path.join(baseDir, TASK_DIR);
    this.tasksFile = path.join(baseDir, TASKS_FILE);
    this.backupDir = path.join(baseDir, BACKUP_DIR);
  }

  async initialize(): Promise<void> {
    if (!fs.existsSync(this.taskDir)) {
      fs.mkdirSync(this.taskDir, { recursive: true });
    }
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
    if (!fs.existsSync(this.tasksFile)) {
      fs.writeFileSync(
        this.tasksFile,
        JSON.stringify(INITIAL_DATA, null, 2),
        'utf-8'
      );
    }
  }

  async load(): Promise<TasksData> {
    await this.initialize();
    try {
      const raw = fs.readFileSync(this.tasksFile, 'utf-8');
      return JSON.parse(raw) as TasksData;
    } catch {
      throw new Error(
        `データファイルが破損しています。task recover で復元できます`
      );
    }
  }

  async save(data: TasksData): Promise<void> {
    await this.backup();
    await this.initialize();
    fs.writeFileSync(this.tasksFile, JSON.stringify(data, null, 2), 'utf-8');
  }

  async backup(): Promise<void> {
    if (!fs.existsSync(this.tasksFile)) return;
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(this.backupDir, `tasks-${timestamp}.json`);
    fs.copyFileSync(this.tasksFile, backupFile);
    await this.pruneBackups();
  }

  private async pruneBackups(): Promise<void> {
    const files = fs
      .readdirSync(this.backupDir)
      .filter((f) => f.startsWith('tasks-') && f.endsWith('.json'))
      .sort();
    if (files.length > MAX_BACKUP_COUNT) {
      const toDelete = files.slice(0, files.length - MAX_BACKUP_COUNT);
      for (const f of toDelete) {
        fs.unlinkSync(path.join(this.backupDir, f));
      }
    }
  }

  getNextId(tasks: Task[]): number {
    if (tasks.length === 0) return 1;
    return Math.max(...tasks.map((t) => t.id)) + 1;
  }
}
