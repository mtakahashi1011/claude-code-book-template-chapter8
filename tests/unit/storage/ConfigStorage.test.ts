import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { ConfigStorage } from '../../../src/storage/ConfigStorage.js';

describe('ConfigStorage', () => {
  let tmpDir: string;
  let storage: ConfigStorage;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'taskcli-cfg-'));
    storage = new ConfigStorage(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('load', () => {
    it('returns empty config when file does not exist', async () => {
      const config = await storage.load();
      expect(config).toEqual({});
    });

    it('returns saved config after save', async () => {
      await storage.save({ currentTaskId: 5 });
      const config = await storage.load();
      expect(config.currentTaskId).toBe(5);
    });
  });

  describe('save', () => {
    it('creates the config file with correct content', async () => {
      await storage.save({ currentTaskId: 3 });
      const configFile = path.join(tmpDir, '.task', 'config.json');
      expect(fs.existsSync(configFile)).toBe(true);
      const raw = JSON.parse(fs.readFileSync(configFile, 'utf-8'));
      expect(raw.currentTaskId).toBe(3);
    });

    it('creates .task directory if it does not exist', async () => {
      await storage.save({});
      expect(fs.existsSync(path.join(tmpDir, '.task'))).toBe(true);
    });
  });

  describe('setPermissions', () => {
    it('sets file permissions to 600 on non-Windows platforms', async () => {
      await storage.save({});
      if (process.platform !== 'win32') {
        const configFile = path.join(tmpDir, '.task', 'config.json');
        const stat = fs.statSync(configFile);
        const mode = stat.mode & 0o777;
        expect(mode).toBe(0o600);
      }
    });
  });
});
