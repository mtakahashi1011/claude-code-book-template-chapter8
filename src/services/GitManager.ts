import simpleGit from 'simple-git';

export class GitManager {
  private baseDir: string;

  constructor(baseDir: string = process.cwd()) {
    this.baseDir = baseDir;
  }

  async isGitRepository(): Promise<boolean> {
    try {
      const git = simpleGit(this.baseDir);
      await git.status();
      return true;
    } catch {
      return false;
    }
  }

  async branchExists(name: string): Promise<boolean> {
    const git = simpleGit(this.baseDir);
    const branches = await git.branchLocal();
    return branches.all.includes(name);
  }

  async createBranch(taskId: number, title: string): Promise<string> {
    const git = simpleGit(this.baseDir);
    const branchName = this.generateBranchName(taskId, title);
    await git.checkoutLocalBranch(branchName);
    return branchName;
  }

  async checkoutBranch(name: string): Promise<void> {
    const git = simpleGit(this.baseDir);
    await git.checkout(name);
  }

  async getCurrentBranch(): Promise<string> {
    const git = simpleGit(this.baseDir);
    const status = await git.status();
    return status.current ?? 'HEAD';
  }

  generateBranchName(taskId: number, title: string): string {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40);
    return slug ? `feature/task-${taskId}-${slug}` : `feature/task-${taskId}`;
  }
}
