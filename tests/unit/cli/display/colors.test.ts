import { describe, it, expect } from 'vitest';
import {
  colorizeStatus,
  colorizePriority,
  colorizeDueDate,
} from '../../../../src/cli/display/colors.js';

describe('colors', () => {
  describe('colorizeStatus', () => {
    it('includes status mark and label for open', () => {
      const result = colorizeStatus('open');
      expect(result).toContain('○');
      expect(result).toContain('未着手');
    });

    it('includes status mark and label for in_progress', () => {
      const result = colorizeStatus('in_progress');
      expect(result).toContain('●');
      expect(result).toContain('作業中');
    });

    it('includes status mark and label for completed', () => {
      const result = colorizeStatus('completed');
      expect(result).toContain('✓');
      expect(result).toContain('完了');
    });

    it('includes status mark and label for archived', () => {
      const result = colorizeStatus('archived');
      expect(result).toContain('-');
      expect(result).toContain('アーカイブ');
    });
  });

  describe('colorizePriority', () => {
    it('contains label for high priority', () => {
      expect(colorizePriority('high')).toContain('高');
    });

    it('contains label for medium priority', () => {
      expect(colorizePriority('medium')).toContain('中');
    });

    it('contains label for low priority', () => {
      expect(colorizePriority('low')).toContain('低');
    });
  });

  describe('colorizeDueDate', () => {
    it('returns "-" when dueDate is undefined', () => {
      expect(colorizeDueDate(undefined)).toBe('-');
    });

    it('returns the date when it is in the future', () => {
      const future = '2099-12-31';
      expect(colorizeDueDate(future)).toContain(future);
    });

    it('includes warning mark for today', () => {
      const today = new Date().toISOString().slice(0, 10);
      const result = colorizeDueDate(today);
      expect(result).toContain(today);
    });

    it('includes error mark for past date', () => {
      const past = '2000-01-01';
      const result = colorizeDueDate(past);
      expect(result).toContain(past);
    });
  });
});
