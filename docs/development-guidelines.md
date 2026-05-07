# 開発ガイドライン (Development Guidelines)

## コーディング規約

### 命名規則

#### 変数・関数

```typescript
// ✅ 良い例
const currentTaskId = config.currentTaskId;
async function changeTaskStatus(id: number, status: TaskStatus): Promise<Task> { }
const isGitRepository = await gitManager.isGitRepository();

// ❌ 悪い例
const id = config.id;
async function change(n: number, s: string): Promise<any> { }
const flag = await git.check();
```

**原則**:
- 変数: camelCase、名詞または名詞句
- 関数: camelCase、動詞で始める（`create`, `get`, `list`, `change`, `delete`）
- 定数: UPPER_SNAKE_CASE（例: `MAX_BACKUP_COUNT = 10`）
- Boolean: `is`, `has`, `can` で始める（例: `isGitRepository`, `hasGithubToken`）

#### クラス・インターフェース

```typescript
// クラス: PascalCase + 役割接尾辞
class TaskManager { }
class GitHubManager { }
class FileStorage { }

// インターフェース: PascalCase（I接頭辞なし）
interface Task { }
interface CreateTaskInput { }

// 型エイリアス: PascalCase
type TaskStatus = 'open' | 'in_progress' | 'completed' | 'archived';
type TaskPriority = 'high' | 'medium' | 'low';
```

---

### コードフォーマット

- **インデント**: 2スペース
- **行の長さ**: 最大100文字
- **セミコロン**: あり
- **クォート**: シングルクォート（`'`）

Prettierの設定（`.prettierrc`）:
```json
{
  "semi": true,
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "trailingComma": "es5"
}
```

---

### 型定義

**`any` を使わない**:
```typescript
// ✅ 良い例
function loadData(): TasksData {
  const raw = JSON.parse(fs.readFileSync(TASKS_FILE, 'utf-8'));
  return raw as TasksData;
}

// ❌ 悪い例
function loadData(): any {
  return JSON.parse(fs.readFileSync(TASKS_FILE, 'utf-8'));
}
```

**明示的な型注釈を付ける**（関数の引数・戻り値）:
```typescript
// ✅ 良い例
async function createTask(input: CreateTaskInput): Promise<Task> { }

// ❌ 悪い例
async function createTask(input) { }  // any型になる
```

**インターフェース vs 型エイリアス**:
- 拡張可能なオブジェクト型 → `interface`
- ユニオン型・プリミティブ → `type`

---

### 関数設計

**単一責務の原則**（1関数 = 1つのこと）:
```typescript
// ✅ 良い例
function generateBranchName(taskId: number, title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return slug ? `feature/task-${taskId}-${slug}` : `feature/task-${taskId}`;
}

async function createBranch(taskId: number, title: string): Promise<string> {
  const branchName = generateBranchName(taskId, title);
  await git.checkoutLocalBranch(branchName);
  return branchName;
}
```

**関数の長さ**: 目標20行以内、50行を超えたら分割を検討

**引数が3つ以上になる場合はオプションオブジェクトにまとめる**:
```typescript
// ✅ 良い例
interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string;
}
async function createTask(input: CreateTaskInput): Promise<Task> { }

// ❌ 悪い例
async function createTask(
  title: string, description: string, priority: string, dueDate: string
): Promise<Task> { }
```

---

### エラーハンドリング

**カスタムエラークラスの定義**（`src/types/errors.ts`）:
```typescript
export class TaskNotFoundError extends Error {
  constructor(public taskId: number) {
    super(`タスク #${taskId} が見つかりません`);
    this.name = 'TaskNotFoundError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public field: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class GitNotFoundError extends Error {
  constructor() {
    super('Gitリポジトリが見つかりません。git init を実行してください');
    this.name = 'GitNotFoundError';
  }
}

export class GitHubAuthError extends Error {
  constructor() {
    super('GitHub認証に失敗しました。task config --token [TOKEN] で設定してください');
    this.name = 'GitHubAuthError';
  }
}
```

**エラーハンドリングパターン**:
```typescript
// サービスレイヤー: カスタムエラーをスロー
async function getTask(id: number): Promise<Task> {
  const task = data.tasks.find(t => t.id === id);
  if (!task) throw new TaskNotFoundError(id);
  return task;
}

// CLIレイヤー: エラーをキャッチしてユーザーに表示
try {
  await taskManager.startTask(id);
} catch (error) {
  if (error instanceof TaskNotFoundError) {
    console.error(chalk.red(`Error: ${error.message}`));
    process.exit(1);
  }
  if (error instanceof GitNotFoundError) {
    console.error(chalk.red(`Error: ${error.message}`));
    process.exit(1);
  }
  throw error; // 予期しないエラーは上位に伝播
}
```

**エラーを無視しない** — `catch` して何もしないコードは禁止:
```typescript
// ❌ 悪い例
try {
  await backup();
} catch (e) {
  // 無視
}

// ✅ 良い例
try {
  await backup();
} catch (error) {
  console.warn(chalk.yellow(`Warning: バックアップに失敗しました: ${error}`));
}
```

---

### コメント規約

**WHYを説明する（WHATは書かない）**:
```typescript
// ✅ 良い例: なぜそうするかを説明
// GitHub APIのレート制限（60req/h）を考慮し、sync はバッチで実行
await syncInBatches(issues);

// ✅ 良い例: 非自明な制約の説明
// slug を40文字に切り捨て。feature/task-{id}- プレフィックスを加えてブランチ名全体が約50文字以内に収まる
const slug = title.slice(0, 40);

// ❌ 悪い例: コードを読めば分かること
// 配列の長さを取得する
const len = tasks.length;
```

**TSDocは公開APIにのみ付ける**（サービスクラスのpublicメソッド）:
```typescript
/**
 * タスクを開始し、対応するGitブランチを作成する
 *
 * @param id - タスクID
 * @throws {TaskNotFoundError} タスクが存在しない場合
 * @throws {GitNotFoundError} Gitリポジトリが存在しない場合
 */
async startTask(id: number): Promise<Task> { }
```

---

### 非同期処理

`async/await` を一貫して使用する（Promiseチェーンは使わない）:
```typescript
// ✅ 良い例
async function listTasks(filter: TaskFilter): Promise<Task[]> {
  const data = await storage.load();
  return data.tasks.filter(t => matchesFilter(t, filter));
}

// ❌ 悪い例
function listTasks(filter: TaskFilter): Promise<Task[]> {
  return storage.load().then(data => data.tasks.filter(t => matchesFilter(t, filter)));
}
```

---

## Git運用ルール

### ブランチ戦略

TaskCLI は個人〜小規模チーム向けのため、シンプルな **GitHub Flow** を採用する:

```
main（本番・安定版）
└── feature/task-{id}-{name}   # タスクに対応した機能ブランチ
└── fix/{内容}                  # バグ修正
└── refactor/{対象}             # リファクタリング
└── docs/{対象}                 # ドキュメントのみの変更
```

**運用ルール**:
- `main` への直接コミットは禁止
- 全ての変更はPRを経由してマージ
- マージ後のブランチは削除する

**TaskCLI 自身を使って開発する**:
```bash
# TaskCLI で管理しているタスクを開始する
task start 5
# → feature/task-5-add-github-sync ブランチが自動作成される
```

---

### コミットメッセージ規約（Conventional Commits）

**フォーマット**:
```
<type>(<scope>): <subject>

<body>（任意）

<footer>（任意）
```

**Type**:
| type | 用途 |
|------|------|
| `feat` | 新機能 |
| `fix` | バグ修正 |
| `docs` | ドキュメントのみ |
| `refactor` | 機能変更なしのリファクタリング |
| `test` | テスト追加・修正 |
| `chore` | ビルド・依存関係の更新 |
| `perf` | パフォーマンス改善 |

**Scope**: 変更対象のコンポーネント（`task`, `git`, `github`, `storage`, `cli`）

**例**:
```
feat(task): タスクの優先度・期限管理機能を追加

--priority オプションと --due オプションを task add に追加。
task list --sort priority でソート可能。

Closes #8
```

**悪い例**:
```
fix bug          ← type/scope/subjectの形式になっていない
update           ← 何を更新したか不明
WIP              ← 作業中コミットをそのままpushしない
```

---

### プルリクエストプロセス

**作成前のチェックリスト**:
- [ ] `npm run typecheck` がパスする
- [ ] `npm run lint` がパスする
- [ ] `npm test` が全てパスする
- [ ] セルフレビューを実施済み

**PRテンプレート**（`.github/pull_request_template.md`）:
```markdown
## 変更の種類
- [ ] 新機能 (feat)
- [ ] バグ修正 (fix)
- [ ] リファクタリング (refactor)
- [ ] ドキュメント (docs)

## 何を変更したか
[簡潔な説明]

## なぜ変更したか
[背景・理由]

## 変更内容
- [変更点1]
- [変更点2]

## テスト
- [ ] ユニットテスト追加
- [ ] 統合テスト追加
- [ ] 手動テスト実施

## 関連Issue
Closes #[番号]
```

**PRの規模目安**:
- 変更ファイル: 10ファイル以内を推奨
- 変更行数: 300行以内を推奨
- 大規模な場合は機能ごとに分割する

---

## テスト戦略

### テストピラミッド

```
         /\
        /E2E\        10%（CLIコマンドのシナリオ）
       /------\
      / 統合   \      20%（複数コンポーネントの連携）
     /----------\
    / ユニット   \    70%（各クラスのメソッド単体）
   /--------------\
```

### カバレッジ目標

| 対象 | 目標 |
|------|------|
| `src/services/` | 90%以上（ビジネスロジックは高水準） |
| `src/storage/` | 80%以上 |
| `src/cli/` | 60%以上（UI層は低めでも可） |
| 全体 | 80%以上 |

`jest.config.ts` で閾値を設定:
```typescript
coverageThreshold: {
  global: { branches: 80, functions: 80, lines: 80, statements: 80 },
  './src/services/': { branches: 90, functions: 90, lines: 90, statements: 90 },
}
```

### テストの書き方（Given-When-Then）

```typescript
describe('TaskManager', () => {
  describe('createTask', () => {
    it('正常なデータでタスクを作成できる', async () => {
      // Given: 空のストレージで TaskManager を初期化
      const storage = new MockFileStorage();
      const manager = new TaskManager(storage);

      // When: タスクを作成する
      const task = await manager.createTask({ title: 'テストタスク', priority: 'high' });

      // Then: IDが付与されてストレージに保存される
      expect(task.id).toBe(1);
      expect(task.title).toBe('テストタスク');
      expect(task.status).toBe('open');
      expect(storage.saveCalled).toBe(true);
    });

    it('タイトルが空の場合 ValidationError をスローする', async () => {
      // Given
      const manager = new TaskManager(new MockFileStorage());

      // When / Then
      await expect(
        manager.createTask({ title: '' })
      ).rejects.toThrow(ValidationError);
    });
  });
});
```

### テスト命名規則

`[条件]_[期待結果]` 形式（日本語で記述）:
```typescript
it('タイトルが空の場合、ValidationError をスローする', ...)
it('存在しない ID を指定した場合、TaskNotFoundError をスローする', ...)
it('Gitリポジトリがない環境で task start を実行した場合、GitNotFoundError をスローする', ...)
```

### モック方針

- **ユニットテスト**: ファイルシステム・Git・GitHub APIは全てモック
- **統合テスト**: 一時ディレクトリ（`tmp/test-{timestamp}/`）を使い実ファイルシステムで検証。テスト後に削除
- **E2Eテスト**: `execSync` でCLIコマンドを実行し、標準出力を検証

---

## コードレビュー基準

### レビューポイント

**機能性**:
- [ ] 要件（機能設計書）を満たしているか
- [ ] エッジケース（0件・大量件・無効ID等）が考慮されているか
- [ ] エラーハンドリングが適切か

**可読性**:
- [ ] 変数・関数名が命名規則に従っているか
- [ ] 複雑なロジックにコメントがあるか

**セキュリティ**:
- [ ] GitHub Tokenがコードやログに出力されていないか
- [ ] ファイルパスに対するディレクトリトラバーサル対策があるか
- [ ] 入力値が適切にバリデーションされているか

**パフォーマンス**:
- [ ] ループ内でファイルI/Oが発生していないか
- [ ] タスク一覧のフィルタリングが効率的か

### レビューコメントの書き方

```markdown
[必須] セキュリティ: GitHub Token が console.log に出力されています。マスクしてください。

[推奨] パフォーマンス: ループ内で毎回ファイルを読み込んでいます。
ループ前に一度だけ読み込むように変更できます:
（修正例のコードを添付）

[提案] この関数名 `process()` は抽象的です。`applyStatusChange()` の方が意図が伝わりやすいと思います。

[質問] この条件分岐は何を意図していますか？
```

---

## 開発環境セットアップ

### 必要なツール

| ツール | バージョン | 確認コマンド |
|--------|-----------|-------------|
| Node.js | v18以上（v24.11.0推奨） | `node -v` |
| npm | 11.x（Node.js v24.11.0に同梱） | `npm -v` |
| Git | v2以上 | `git --version` |

### セットアップ手順

```bash
# 1. リポジトリのクローン
git clone https://github.com/{owner}/task-cli.git
cd task-cli

# 2. 依存関係のインストール
npm install

# 3. ビルド確認
npm run build

# 4. CLIのローカルリンク（開発中に task コマンドとして使用）
npm link

# 5. 動作確認
task --help
task add "セットアップ確認"
task list
```

### 開発時のコマンド

```bash
npm run build          # TypeScriptをコンパイル
npm run dev            # tsx でソースを直接実行（コンパイル不要）
npm test               # Jest テスト実行
npm run test:coverage  # カバレッジ付きテスト
npm run lint           # ESLint チェック
npm run lint:fix       # ESLint 自動修正
npm run typecheck      # 型チェックのみ（コンパイルしない）
npm run format         # Prettier フォーマット
```

---

## 品質自動化

### CI/CD（GitHub Actions）

`.github/workflows/ci.yml`:
```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '24'
          cache: 'npm'
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm test -- --coverage
      - run: npm run build
```

### Pre-commit フック（Husky + lint-staged）

コミット前に自動でLint・型チェックを実行:
```json
// package.json
{
  "lint-staged": {
    "*.{ts}": ["eslint --fix", "prettier --write"]
  }
}
```

```bash
# .husky/pre-commit
npm run lint-staged
npm run typecheck
```

---

## 実装完了チェックリスト

コードをコミットする前に確認:

### コード品質
- [ ] 命名規則（PascalCase / camelCase / UPPER_SNAKE_CASE）に従っている
- [ ] `any` 型を使っていない
- [ ] 関数が単一責務で50行以内
- [ ] マジックナンバー（ハードコードされた数値・文字列）がない
- [ ] エラーハンドリングが実装されている（エラーを無視していない）

### セキュリティ
- [ ] GitHub Tokenがログや出力に含まれていない
- [ ] 入力値のバリデーションが実装されている

### テスト
- [ ] 新機能・バグ修正にテストを追加した
- [ ] `npm test` が全てパスする
- [ ] カバレッジが低下していない

### ツール
- [ ] `npm run typecheck` がパスする
- [ ] `npm run lint` がパスする
- [ ] `npm run format` を実行済み
