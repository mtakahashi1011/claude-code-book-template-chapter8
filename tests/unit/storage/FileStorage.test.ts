import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { FileStorage } from '../../../src/storage/FileStorage.js';
import type { TasksData } from '../../../src/types/task.js';

describe('FileStorage', () => {
  let tmpDir: string;
  let storage: FileStorage;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'taskcli-test-'));
    storage = new FileStorage(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('initialize', () => {
    it('creates .task directory and tasks.json on first run', async () => {
      await storage.initialize();
      expect(fs.existsSync(path.join(tmpDir, '.task'))).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, '.task', 'tasks.json'))).toBe(
        true
      );
    });

    it('does not overwrite existing tasks.json', async () => {
      await storage.initialize();
      const data: TasksData = { version: '1', tasks: [] };
      data.tasks.push({
        id: 1,
        title: 'existing',
        status: 'open',
        priority: 'medium',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        statusHistory: [],
      });
      await storage.save(data);
      await storage.initialize();
      const loaded = await storage.load();
      expect(loaded.tasks).toHaveLength(1);
    });
  });

  describe('load', () => {
    it('returns initial data when file does not exist', async () => {
      const data = await storage.load();
      expect(data.version).toBe('1');
      expect(data.tasks).toEqual([]);
    });
  });

  describe('save and load', () => {
    it('persists and retrieves tasks correctly', async () => {
      const now = new Date().toISOString();
      const task = {
        id: 1,
        title: 'test task',
        status: 'open' as const,
        priority: 'medium' as const,
        createdAt: now,
        updatedAt: now,
        statusHistory: [],
      };
      await storage.save({ version: '1', tasks: [task] });
      const loaded = await storage.load();
      expect(loaded.tasks).toHaveLength(1);
      expect(loaded.tasks[0].title).toBe('test task');
    });
  });

  describe('backup', () => {
    it('creates a backup file before save', async () => {
      await storage.initialize();
      await storage.save({ version: '1', tasks: [] });
      const backupDir = path.join(tmpDir, '.task', 'backups');
      const files = fs.readdirSync(backupDir);
      expect(files.length).toBeGreaterThan(0);
    });
  });

  describe('getNextId', () => {
    it('returns 1 for empty task list', () => {
      expect(storage.getNextId([])).toBe(1);
    });

    it('returns max id + 1', () => {
      const tasks = [
        {
          id: 3,
          title: 'a',
          status: 'open' as const,
          priority: 'medium' as const,
          createdAt: '',
          updatedAt: '',
          statusHistory: [],
        },
        {
          id: 1,
          title: 'b',
          status: 'open' as const,
          priority: 'medium' as const,
          createdAt: '',
          updatedAt: '',
          statusHistory: [],
        },
      ];
      expect(storage.getNextId(tasks)).toBe(4);
    });
  });
});
