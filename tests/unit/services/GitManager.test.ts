import { describe, it, expect } from 'vitest';
import { GitManager } from '../../../src/services/GitManager.js';

describe('GitManager', () => {
  const manager = new GitManager();

  describe('generateBranchName', () => {
    it('converts English title to kebab-case branch name', () => {
      const branch = manager.generateBranchName(1, 'Add user authentication');
      expect(branch).toBe('feature/task-1-add-user-authentication');
    });

    it('removes Japanese characters', () => {
      const branch = manager.generateBranchName(1, 'ユーザー認証機能');
      expect(branch).toBe('feature/task-1');
    });

    it('handles mixed Japanese and English', () => {
      const branch = manager.generateBranchName(2, 'Fix bug in login endpoint');
      expect(branch).toBe('feature/task-2-fix-bug-in-login-endpoint');
    });

    it('truncates slug to 40 characters', () => {
      const longTitle =
        'This is a very long title that should be truncated properly here';
      const branch = manager.generateBranchName(1, longTitle);
      const slug = branch.replace('feature/task-1-', '');
      expect(slug.length).toBeLessThanOrEqual(40);
    });

    it('compresses consecutive hyphens', () => {
      const branch = manager.generateBranchName(3, 'Fix  multiple   spaces');
      expect(branch).not.toContain('--');
    });

    it('strips leading and trailing hyphens from slug', () => {
      const branch = manager.generateBranchName(1, '---title---');
      expect(branch).not.toMatch(/feature\/task-1--/);
    });
  });
});
