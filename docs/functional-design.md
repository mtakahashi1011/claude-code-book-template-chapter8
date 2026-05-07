# 機能設計書 (Functional Design Document)

## システム構成図

```mermaid
graph TB
    User[ユーザー]
    CLI["CLIレイヤー\n(Commander.js)"]
    Service["サービスレイヤー\n(TaskManager / GitManager / GitHubManager)"]
    Storage["データレイヤー\n(FileStorage)"]
    Git["Git\n(simple-git)"]
    GitHub["GitHub API\n(REST API v3)"]
    JSON[(".task/tasks.json")]
    Config[(".task/config.json")]

    User --> CLI
    CLI --> Service
    Service --> Storage
    Service --> Git
    Service --> GitHub
    Storage --> JSON
    Storage --> Config
```

## 技術スタック

| 分類 | 技術 | 選定理由 |
|------|------|----------|
| 言語 | TypeScript 5.x | 型安全性によるバグ早期発見、IDEサポート |
| CLIフレームワーク | Commander.js | 学習コストが低く機能が十分、npmで最も普及 |
| Git操作 | simple-git | Node.jsからGitを操作する定番ライブラリ |
| GitHub API | Octokit REST | 公式クライアント、型定義が充実 |
| テーブル表示 | cli-table3 | ターミナルでの表形式表示に対応 |
| カラー出力 | chalk | ターミナルカラー出力の事実上の標準 |
| データ保存 | JSON（MVP）| シンプル・Gitで管理可能、必要時SQLiteへ移行 |
| ランタイム | Node.js 18+ | LTS版、十分なエコシステム |
| テスト | Jest + ts-jest | TypeScript対応、スナップショットテスト |

---

## データモデル定義

### エンティティ: Task

```typescript
interface Task {
  id: number;                    // 連番ID（1から始まる）
  title: string;                 // タスクタイトル（1-200文字）
  description?: string;          // 詳細説明（Markdown形式、オプション）
  status: TaskStatus;            // タスクステータス
  priority: TaskPriority;        // 優先度
  branchName?: string;           // 紐付けられたGitブランチ名
  dueDate?: string;              // 期限（ISO 8601形式: "YYYY-MM-DD"）
  createdAt: string;             // 作成日時（ISO 8601形式）
  updatedAt: string;             // 更新日時（ISO 8601形式）
  statusHistory: StatusChange[]; // ステータス変更履歴
  githubIssueNumber?: number;    // 連携しているGitHub Issue番号
}

type TaskStatus = 'open' | 'in_progress' | 'completed' | 'archived';
type TaskPriority = 'high' | 'medium' | 'low';

interface StatusChange {
  from: TaskStatus;
  to: TaskStatus;
  changedAt: string; // ISO 8601形式
}
```

**制約**:
- `id` は1から始まる連番、削除しても欠番になる（再利用しない）
- `title` は1文字以上200文字以内
- `status` のデフォルトは `open`
- `priority` のデフォルトは `medium`
- `statusHistory` は変更のたびに追記され、削除しない

---

### エンティティ: Config

```typescript
interface Config {
  github?: {
    token: string;       // Personal Access Token（暗号化なし、ファイルパーミッション600で保護）
    owner?: string;      // GitHubリポジトリオーナー
    repo?: string;       // GitHubリポジトリ名
  };
  currentTaskId?: number; // 現在作業中のタスクID（task start で設定）
}
```

---

### ER図

```mermaid
erDiagram
    TASK ||--o{ STATUS_CHANGE : has
    TASK {
        int id PK
        string title
        string description
        string status
        string priority
        string branchName
        string dueDate
        string createdAt
        string updatedAt
        int githubIssueNumber
    }
    STATUS_CHANGE {
        string from
        string to
        string changedAt
    }
```

---

## ファイル構造

```
.task/
├── tasks.json      # タスクデータ
├── config.json     # 設定データ（GitHub Token等）
└── backups/        # 自動バックアップ（変更前に保存）
    └── tasks-{timestamp}.json
```

**tasks.json の例**:
```json
{
  "version": "1",
  "tasks": [
    {
      "id": 1,
      "title": "ユーザー認証機能の実装",
      "description": "JWTを使ったログイン・ログアウト機能",
      "status": "in_progress",
      "priority": "high",
      "branchName": "feature/task-1-user-authentication",
      "dueDate": "2025-02-15",
      "createdAt": "2025-01-20T10:00:00.000Z",
      "updatedAt": "2025-01-21T09:00:00.000Z",
      "statusHistory": [
        { "from": "open", "to": "in_progress", "changedAt": "2025-01-21T09:00:00.000Z" }
      ]
    }
  ]
}
```

---

## コンポーネント設計

### CLIレイヤー（`src/cli/`）

**責務**:
- ユーザー入力の受付とバリデーション
- サービスの呼び出し
- 結果の整形・カラー表示

```typescript
// src/cli/commands/add.ts
class AddCommand {
  execute(title: string, options: AddOptions): Promise<void>;
}

// src/cli/commands/list.ts
class ListCommand {
  execute(options: ListOptions): Promise<void>;
}

// src/cli/commands/start.ts
class StartCommand {
  execute(id: number): Promise<void>;
}

// src/cli/commands/done.ts
class DoneCommand {
  execute(id: number, options: DoneOptions): Promise<void>;
}

// src/cli/display/table.ts
class TableDisplay {
  renderTaskList(tasks: Task[]): string;
  renderTaskDetail(task: Task): string;
}
```

---

### サービスレイヤー（`src/services/`）

**責務**: ビジネスロジックの実装

```typescript
// src/services/task-manager.ts
class TaskManager {
  createTask(data: CreateTaskInput): Promise<Task>;
  listTasks(filter: TaskFilter): Promise<Task[]>;
  getTask(id: number): Promise<Task>;
  updateTask(id: number, data: UpdateTaskInput): Promise<Task>;
  deleteTask(id: number): Promise<void>;
  changeStatus(id: number, status: TaskStatus): Promise<Task>;
  searchTasks(keyword: string): Promise<Task[]>;
}

interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
}

interface TaskFilter {
  status?: TaskStatus | 'all';
  sortBy?: 'id' | 'priority' | 'dueDate' | 'createdAt';
}

// src/services/git-manager.ts
class GitManager {
  createBranch(taskId: number, title: string): Promise<string>;  // ブランチ名を返す
  getCurrentBranch(): Promise<string>;
  isGitRepository(): Promise<boolean>;
  branchExists(name: string): Promise<boolean>;
}

// src/services/github-manager.ts
class GitHubManager {
  createPR(taskId: number, title: string, branchName: string): Promise<string>; // PR URLを返す
  syncIssues(): Promise<SyncResult>;
  importIssues(): Promise<Task[]>;
}
```

---

### データレイヤー（`src/storage/`）

**責務**: データの永続化と取得

```typescript
// src/storage/file-storage.ts
class FileStorage {
  load(): Promise<TasksData>;
  save(data: TasksData): Promise<void>;
  backup(): Promise<void>;        // 保存前に自動バックアップ
  initialize(): Promise<void>;    // .task/ ディレクトリと初期ファイルを作成
}

// src/storage/config-storage.ts
class ConfigStorage {
  load(): Promise<Config>;
  save(config: Config): Promise<void>;
  setPermissions(): Promise<void>; // ファイルを chmod 600 に設定
}
```

---

## ユースケース図

### ユースケース1: `task start [id]`（タスク開始・ブランチ作成）

```mermaid
sequenceDiagram
    participant User
    participant CLI
    participant TaskManager
    participant GitManager
    participant FileStorage
    participant ConfigStorage

    User->>CLI: task start 1
    CLI->>TaskManager: getTask(1)
    TaskManager->>FileStorage: load()
    FileStorage-->>TaskManager: tasksData
    TaskManager-->>CLI: task
    CLI->>GitManager: isGitRepository()
    GitManager-->>CLI: true
    CLI->>GitManager: branchExists("feature/task-1-...")
    GitManager-->>CLI: false
    CLI->>GitManager: createBranch(1, "user-authentication")
    GitManager-->>CLI: "feature/task-1-user-authentication"
    CLI->>TaskManager: changeStatus(1, "in_progress")
    TaskManager->>FileStorage: backup()
    TaskManager->>FileStorage: save(updated)
    FileStorage-->>TaskManager: ok
    TaskManager-->>CLI: updatedTask
    CLI->>ConfigStorage: save({ currentTaskId: 1 })
    ConfigStorage-->>CLI: ok
    CLI-->>User: "ブランチ feature/task-1-user-authentication を作成し、タスク #1 を開始しました"
```

---

### ユースケース2: `task done [id]`（タスク完了・PR作成）

```mermaid
sequenceDiagram
    participant User
    participant CLI
    participant TaskManager
    participant GitHubManager
    participant FileStorage

    User->>CLI: task done 1
    CLI->>TaskManager: getTask(1)
    TaskManager-->>CLI: task
    CLI->>User: "GitHub PRを自動作成しますか? [Y/n]"
    User->>CLI: Y
    CLI->>GitHubManager: createPR(1, "ユーザー認証機能の実装", "feature/task-1-...")
    GitHubManager-->>CLI: "https://github.com/owner/repo/pull/42"
    CLI->>TaskManager: changeStatus(1, "completed")
    TaskManager->>FileStorage: backup()
    TaskManager->>FileStorage: save(updated)
    FileStorage-->>TaskManager: ok
    TaskManager-->>CLI: updatedTask
    CLI-->>User: "タスク #1 を完了しました\nPR: https://github.com/owner/repo/pull/42"
```

---

### ユースケース3: `task list`（タスク一覧表示）

```mermaid
sequenceDiagram
    participant User
    participant CLI
    participant TaskManager
    participant FileStorage

    User->>CLI: task list
    CLI->>TaskManager: listTasks({ status: "all_except_archived" })
    TaskManager->>FileStorage: load()
    FileStorage-->>TaskManager: tasksData
    TaskManager-->>CLI: Task[]
    CLI->>CLI: テーブル形式に整形・カラー適用
    CLI-->>User: カラー付きテーブル表示
```

---

## タスクステータス遷移図

```mermaid
stateDiagram-v2
    [*] --> open : task add
    open --> in_progress : task start
    in_progress --> completed : task done
    open --> archived : task archive
    completed --> archived : task archive
    in_progress --> open : task reopen（将来機能）

note: open → completed の直接遷移は禁止（task start を経由すること）
```

---

## ブランチ命名規則

`task start [id]` 実行時に以下のルールでブランチ名を自動生成:

```
feature/task-{id}-{title-in-kebab-case}
```

**変換ルール**:
1. タイトルをすべて小文字に変換
2. スペース・記号を `-` に置換
3. 日本語はローマ字変換せず除去（英語部分のみ使用）
4. 先頭・末尾の `-` を除去
5. 連続する `-` を単一の `-` に圧縮
6. slug部分を40文字で切り捨て（`feature/task-{id}-` プレフィックスを加算してブランチ名全体が約50文字以内になるよう設計）

**例**:
- `"Add user authentication"` → `feature/task-1-add-user-authentication`
- `"ユーザー認証機能"` → `feature/task-1` （日本語のみの場合はIDのみ）
- `"Fix bug in login endpoint"` → `feature/task-2-fix-bug-in-login-endpoint`

---

## UI設計（CLI出力）

### `task list` の表示フォーマット

```
ID   ステータス     優先度   タイトル                          期限          ブランチ
────────────────────────────────────────────────────────────────────────────────────
1    ● 作業中       高       ユーザー認証機能の実装             2025-02-15    feature/task-1-...
2    ○ 未着手       中       データエクスポート機能             -             -
3    ✓ 完了         低       初期セットアップ                   -             feature/task-3-...
```

### カラーコーディング

**ステータスの色分け**:
- `open`（未着手）: 白（デフォルト）、`○` マーク
- `in_progress`（作業中）: 黄色、`●` マーク
- `completed`（完了）: 緑色、`✓` マーク
- `archived`（アーカイブ）: グレー、`-` マーク

**優先度の色分け**:
- `high`（高）: 赤色
- `medium`（中）: 黄色
- `low`（低）: 青色

**期限の警告表示**:
- 期限当日: 橙色 + ⚠️ マーク
- 期限超過: 赤色 + ❌ マーク

---

### `task show [id]` の表示フォーマット

```
タスク #1: ユーザー認証機能の実装
─────────────────────────────────────────
ステータス  : ● 作業中
優先度      : 高
期限        : 2025-02-15
ブランチ    : feature/task-1-user-authentication
作成日時    : 2025-01-20 10:00
更新日時    : 2025-01-21 09:00

説明:
  JWTを使ったログイン・ログアウト機能

ステータス履歴:
  2025-01-20 10:00  open → in_progress
```

---

## パフォーマンス最適化

- **遅延ロード**: GitHub API呼び出しは必要なコマンド（`sync` / `done --pr`）のみで実行
- **全件上書き保存**: `FileStorage.save(data: TasksData)` はデータ全体を一括でJSONとして書き込む。タスク件数が少ない（10,000件以内）ため全件上書きでも100ms以内に収まる設計
- **バックアップの世代管理**: `.task/backups/` に直近10世代のみ保持し、古いものは自動削除

---

## セキュリティ考慮事項

- **GitHub Token保護**: `.task/config.json` のファイルパーミッションを `600`（オーナーのみ読み書き可）に設定
- **`.gitignore` への追加**: `task init` 時に `.task/` を `.gitignore` に自動追加し、認証情報のコミットを防止
- **環境変数サポート**: `TASKCLI_GITHUB_TOKEN` 環境変数を優先的に参照し、設定ファイルへの書き込みを不要にできる
- **入力サニタイズ**: タスクタイトルのブランチ名への変換時に特殊文字を除去

---

## エラーハンドリング

### エラーの分類

| エラー種別 | 処理 | ユーザーへの表示 |
|-----------|------|-----------------|
| 入力バリデーションエラー | 処理を中断 | `Error: タイトルは1〜200文字で入力してください` |
| Gitリポジトリなし | 処理を中断 | `Error: Gitリポジトリが見つかりません。git init を実行してください` |
| タスクが見つからない | 処理を中断 | `Error: タスク #[id] が見つかりません` |
| ブランチ重複 | 確認プロンプトを表示 | `ブランチ [name] は既に存在します。切り替えますか? [Y/n]` |
| GitHub API認証エラー | 処理を中断 | `Error: GitHub認証に失敗しました。task config --token [TOKEN] で設定してください` |
| GitHub API制限エラー | 処理を中断 | `Error: GitHub APIのレート制限に達しました。しばらく待ってから再試行してください` |
| データファイル破損 | バックアップから復元案内 | `Error: データファイルが破損しています。task recover で復元できます` |
| ネットワークエラー | 処理を中断 | `Error: ネットワークに接続できません。接続を確認してください` |

---

## テスト戦略

### ユニットテスト（`src/**/*.test.ts`）

- `TaskManager` の各メソッド（CRUD操作、ステータス変更、検索）
- `GitManager` のブランチ名生成ロジック
- `FileStorage` の読み書き・バックアップ
- エラーハンドリング（各エラーケース）

### 統合テスト（`tests/integration/`）

- `task add` → `task start` → `task done` の一連のフロー
- ファイルシステムを使ったデータ永続化の確認
- Git操作との連携（テスト用ローカルリポジトリを使用）

### E2Eテスト（`tests/e2e/`）

- 全CLIコマンドの正常系・異常系
- `task list` の出力フォーマット確認（スナップショットテスト）
- GitHub API連携のモックテスト
