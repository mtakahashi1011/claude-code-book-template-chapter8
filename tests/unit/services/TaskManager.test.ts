import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { TaskManager } from '../../../src/services/TaskManager.js';
import { FileStorage } from '../../../src/storage/FileStorage.js';

describe('TaskManager', () => {
  let tmpDir: string;
  let storage: FileStorage;
  let manager: TaskManager;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'taskcli-tm-'));
    storage = new FileStorage(tmpDir);
    manager = new TaskManager(storage);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('createTask', () => {
    it('creates a task with auto-incremented id', async () => {
      const task = await manager.createTask({ title: 'First task' });
      expect(task.id).toBe(1);
      expect(task.title).toBe('First task');
      expect(task.status).toBe('open');
      expect(task.priority).toBe('medium');
    });

    it('auto-increments id correctly', async () => {
      await manager.createTask({ title: 'Task 1' });
      const task2 = await manager.createTask({ title: 'Task 2' });
      expect(task2.id).toBe(2);
    });

    it('uses provided priority and dueDate', async () => {
      const task = await manager.createTask({
        title: 'High priority',
        priority: 'high',
        dueDate: '2025-12-31',
      });
      expect(task.priority).toBe('high');
      expect(task.dueDate).toBe('2025-12-31');
    });
  });

  describe('getTask', () => {
    it('returns the task by id', async () => {
      await manager.createTask({ title: 'Test' });
      const task = await manager.getTask(1);
      expect(task.title).toBe('Test');
    });

    it('throws an error when task not found', async () => {
      await expect(manager.getTask(999)).rejects.toThrow(
        'タスク #999 が見つかりません'
      );
    });
  });

  describe('listTasks', () => {
    beforeEach(async () => {
      await manager.createTask({ title: 'Open task' });
      const t2 = await manager.createTask({ title: 'In progress task' });
      await manager.changeStatus(t2.id, 'in_progress');
      const t3 = await manager.createTask({ title: 'Archived task' });
      await manager.changeStatus(t3.id, 'archived');
    });

    it('excludes archived tasks by default', async () => {
      const tasks = await manager.listTasks();
      expect(tasks.some((t) => t.status === 'archived')).toBe(false);
      expect(tasks).toHaveLength(2);
    });

    it('returns only specified status when filter applied', async () => {
      const tasks = await manager.listTasks({ status: 'open' });
      expect(tasks).toHaveLength(1);
      expect(tasks[0].status).toBe('open');
    });

    it('returns all tasks when status is "all"', async () => {
      const tasks = await manager.listTasks({ status: 'all' });
      expect(tasks).toHaveLength(3);
    });
  });

  describe('deleteTask', () => {
    it('removes the task from storage', async () => {
      await manager.createTask({ title: 'To delete' });
      await manager.deleteTask(1);
      await expect(manager.getTask(1)).rejects.toThrow();
    });

    it('throws when task does not exist', async () => {
      await expect(manager.deleteTask(999)).rejects.toThrow(
        'タスク #999 が見つかりません'
      );
    });
  });

  describe('changeStatus', () => {
    it('changes status and records history', async () => {
      await manager.createTask({ title: 'Status test' });
      const updated = await manager.changeStatus(1, 'in_progress');
      expect(updated.status).toBe('in_progress');
      expect(updated.statusHistory).toHaveLength(1);
      expect(updated.statusHistory[0].from).toBe('open');
      expect(updated.statusHistory[0].to).toBe('in_progress');
    });
  });
});
