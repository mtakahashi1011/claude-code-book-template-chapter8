export interface Config {
  github?: {
    token: string;
    owner?: string;
    repo?: string;
  };
  currentTaskId?: number;
}
