import fs from 'fs';
import path from 'path';
import type { Config } from '../types/config.js';

const TASK_DIR = '.task';
const CONFIG_FILE = path.join(TASK_DIR, 'config.json');
const INITIAL_CONFIG: Config = {};

export class ConfigStorage {
  private configFile: string;

  constructor(baseDir: string = process.cwd()) {
    this.configFile = path.join(baseDir, CONFIG_FILE);
  }

  async load(): Promise<Config> {
    if (!fs.existsSync(this.configFile)) {
      return { ...INITIAL_CONFIG };
    }
    try {
      const raw = fs.readFileSync(this.configFile, 'utf-8');
      return JSON.parse(raw) as Config;
    } catch (error) {
      process.stderr.write(
        `Warning: 設定ファイルの読み込みに失敗しました。デフォルト設定を使用します: ${error}\n`
      );
      return { ...INITIAL_CONFIG };
    }
  }

  async save(config: Config): Promise<void> {
    const dir = path.dirname(this.configFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.configFile, JSON.stringify(config, null, 2), 'utf-8');
    await this.setPermissions();
  }

  async setPermissions(): Promise<void> {
    if (fs.existsSync(this.configFile) && process.platform !== 'win32') {
      fs.chmodSync(this.configFile, 0o600);
    }
  }
}
