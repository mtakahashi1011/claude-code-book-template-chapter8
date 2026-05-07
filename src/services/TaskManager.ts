import { FileStorage } from '../storage/FileStorage.js';
import type { Task, TaskStatus } from '../types/task.js';
import type {
  CreateTaskInput,
  TaskFilter,
  UpdateTaskInput,
} from '../types/input.js';

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

export class TaskManager {
  private storage: FileStorage;

  constructor(storage?: FileStorage) {
    this.storage = storage ?? new FileStorage();
  }

  async createTask(input: CreateTaskInput): Promise<Task> {
    const data = await this.storage.load();
    const now = new Date().toISOString();
    const task: Task = {
      id: this.storage.getNextId(data.tasks),
      title: input.title,
      description: input.description,
      status: 'open',
      priority: input.priority ?? 'medium',
      dueDate: input.dueDate,
      createdAt: now,
      updatedAt: now,
      statusHistory: [],
    };
    data.tasks.push(task);
    await this.storage.save(data);
    return task;
  }

  async listTasks(filter: TaskFilter = {}): Promise<Task[]> {
    const data = await this.storage.load();
    let tasks = data.tasks;

    if (filter.status === 'all') {
      // return all
    } else if (filter.status) {
      tasks = tasks.filter((t) => t.status === filter.status);
    } else {
      tasks = tasks.filter((t) => t.status !== 'archived');
    }

    if (filter.sortBy === 'priority') {
      tasks = tasks.sort(
        (a, b) =>
          (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1)
      );
    } else if (filter.sortBy === 'dueDate') {
      tasks = tasks.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
    } else if (filter.sortBy === 'createdAt') {
      tasks = tasks.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    } else {
      tasks = tasks.sort((a, b) => a.id - b.id);
    }

    return tasks;
  }

  async getTask(id: number): Promise<Task> {
    const data = await this.storage.load();
    const task = data.tasks.find((t) => t.id === id);
    if (!task) {
      throw new Error(`タスク #${id} が見つかりません`);
    }
    return task;
  }

  async updateTask(id: number, input: UpdateTaskInput): Promise<Task> {
    const data = await this.storage.load();
    const index = data.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new Error(`タスク #${id} が見つかりません`);
    }
    const task = data.tasks[index];
    const updated: Task = {
      ...task,
      ...Object.fromEntries(
        Object.entries(input).filter(([, v]) => v !== undefined)
      ),
      updatedAt: new Date().toISOString(),
    };
    data.tasks[index] = updated;
    await this.storage.save(data);
    return updated;
  }

  async deleteTask(id: number): Promise<void> {
    const data = await this.storage.load();
    const index = data.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new Error(`タスク #${id} が見つかりません`);
    }
    data.tasks.splice(index, 1);
    await this.storage.save(data);
  }

  async startTask(id: number, branchName: string): Promise<Task> {
    const data = await this.storage.load();
    const index = data.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new Error(`タスク #${id} が見つかりません`);
    }
    const task = data.tasks[index];
    const now = new Date().toISOString();
    const updated: Task = {
      ...task,
      status: 'in_progress',
      branchName,
      updatedAt: now,
      statusHistory: [
        ...task.statusHistory,
        { from: task.status, to: 'in_progress', changedAt: now },
      ],
    };
    data.tasks[index] = updated;
    await this.storage.save(data);
    return updated;
  }

  async changeStatus(id: number, status: TaskStatus): Promise<Task> {
    const data = await this.storage.load();
    const index = data.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new Error(`タスク #${id} が見つかりません`);
    }
    const task = data.tasks[index];
    const now = new Date().toISOString();
    const updated: Task = {
      ...task,
      status,
      updatedAt: now,
      statusHistory: [
        ...task.statusHistory,
        { from: task.status, to: status, changedAt: now },
      ],
    };
    data.tasks[index] = updated;
    await this.storage.save(data);
    return updated;
  }
}
