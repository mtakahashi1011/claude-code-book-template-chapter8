import { describe, it, expect } from 'vitest';
import {
  renderTaskList,
  renderTaskDetail,
} from '../../../../src/cli/display/table.js';
import type { Task } from '../../../../src/types/task.js';

const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: 1,
  title: 'Test task',
  status: 'open',
  priority: 'medium',
  createdAt: '2025-01-20T10:00:00.000Z',
  updatedAt: '2025-01-21T09:00:00.000Z',
  statusHistory: [],
  ...overrides,
});

describe('renderTaskList', () => {
  it('shows empty message when no tasks', () => {
    const result = renderTaskList([]);
    expect(result).toContain('該当するタスクはありません');
  });

  it('renders task id and title in the table', () => {
    const result = renderTaskList([makeTask({ id: 42, title: 'My task' })]);
    expect(result).toContain('42');
    expect(result).toContain('My task');
  });

  it('renders multiple tasks', () => {
    const tasks = [
      makeTask({ id: 1, title: 'First' }),
      makeTask({ id: 2, title: 'Second' }),
    ];
    const result = renderTaskList(tasks);
    expect(result).toContain('First');
    expect(result).toContain('Second');
  });
});

describe('renderTaskDetail', () => {
  it('includes task id and title in the header', () => {
    const result = renderTaskDetail(makeTask({ id: 5, title: 'Detail task' }));
    expect(result).toContain('タスク #5');
    expect(result).toContain('Detail task');
  });

  it('shows description when present', () => {
    const result = renderTaskDetail(
      makeTask({ description: 'A detailed description' })
    );
    expect(result).toContain('A detailed description');
  });

  it('shows status history when present', () => {
    const task = makeTask({
      statusHistory: [
        {
          from: 'open',
          to: 'in_progress',
          changedAt: '2025-01-21T09:00:00.000Z',
        },
      ],
    });
    const result = renderTaskDetail(task);
    expect(result).toContain('open → in_progress');
  });

  it('shows branch name when present', () => {
    const result = renderTaskDetail(
      makeTask({ branchName: 'feature/task-1-test' })
    );
    expect(result).toContain('feature/task-1-test');
  });
});
