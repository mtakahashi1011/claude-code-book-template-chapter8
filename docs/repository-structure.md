# リポジトリ構造定義書 (Repository Structure Document)

## プロジェクト構造

```
task-cli/
├── src/                        # ソースコード
│   ├── cli/                    # CLIレイヤー（コマンド定義・表示）
│   │   ├── commands/           # サブコマンド実装
│   │   └── display/            # テーブル・カラー表示
│   ├── services/               # サービスレイヤー（ビジネスロジック）
│   ├── storage/                # データレイヤー（ファイル永続化）
│   ├── types/                  # 共通型定義
│   └── index.ts                # CLIエントリーポイント
├── tests/                      # テストコード
│   ├── unit/                   # ユニットテスト
│   ├── integration/            # 統合テスト
│   └── e2e/                    # E2Eテスト
├── docs/                       # プロジェクトドキュメント
├── .steering/                  # 作業単位のステアリングファイル
├── .claude/                    # Claude Code設定
├── package.json
├── tsconfig.json
├── jest.config.ts
├── eslint.config.js
├── .prettierrc
└── README.md
```

---

## ディレクトリ詳細

### `src/cli/` （CLIレイヤー）

**役割**: ユーザー入力の受付・バリデーション・結果の整形表示。Commander.jsでサブコマンドを定義し、サービスレイヤーを呼び出す。

#### `src/cli/commands/`

**配置ファイル**:
- `add.ts`: `task add` コマンドの実装
- `list.ts`: `task list` コマンドの実装
- `show.ts`: `task show` コマンドの実装
- `start.ts`: `task start` コマンドの実装
- `done.ts`: `task done` コマンドの実装
- `delete.ts`: `task delete` コマンドの実装
- `archive.ts`: `task archive` コマンドの実装
- `search.ts`: `task search` コマンドの実装
- `sync.ts`: `task sync` コマンドの実装（P1）
- `import.ts`: `task import --github` コマンドの実装（P1）
- `current.ts`: `task current` コマンドの実装
- `recover.ts`: `task recover` コマンドの実装

**命名規則**:
- ファイル名: kebab-case（`add.ts`, `list.ts`）
- コマンドクラス: PascalCase（`AddCommand`, `ListCommand`）

**依存関係**:
- 依存可能: `src/services/`, `src/types/`, `src/cli/display/`
- 依存禁止: `src/storage/`（データレイヤーへの直接アクセス禁止）

**例**:
```
src/cli/commands/
├── add.ts
├── list.ts
├── show.ts
├── start.ts
├── done.ts
├── delete.ts
├── archive.ts
├── search.ts
├── sync.ts
├── import.ts
├── current.ts
└── recover.ts
```

#### `src/cli/display/`

**配置ファイル**:
- `table.ts`: タスク一覧・詳細のテーブル表示
- `colors.ts`: ステータス・優先度のカラー定義

**命名規則**: kebab-case

**依存関係**:
- 依存可能: `src/types/`
- 依存禁止: `src/services/`, `src/storage/`

---

### `src/services/` （サービスレイヤー）

**役割**: ビジネスロジックの実装。タスクのCRUD・ステータス管理・Git操作・GitHub API連携。

**配置ファイル**:
- `TaskManager.ts`: タスクのCRUD・ステータス管理・検索
- `GitManager.ts`: Gitブランチ作成・操作（simple-git）
- `GitHubManager.ts`: GitHub PR作成・Issues同期（Octokit）

**命名規則**:
- ファイル名: PascalCase + `Manager` 接尾辞
- クラス名: ファイル名と同一

**依存関係**:
- 依存可能: `src/storage/`, `src/types/`
- 依存禁止: `src/cli/`（UIレイヤーへの依存禁止）

**例**:
```
src/services/
├── TaskManager.ts
├── GitManager.ts
└── GitHubManager.ts
```

---

### `src/storage/` （データレイヤー）

**役割**: `.task/tasks.json` / `.task/config.json` への読み書き・バックアップ作成。

**配置ファイル**:
- `FileStorage.ts`: タスクデータのJSON読み書き・バックアップ
- `ConfigStorage.ts`: 設定データの読み書き・パーミッション設定

**命名規則**:
- ファイル名: PascalCase + `Storage` 接尾辞

**依存関係**:
- 依存可能: `src/types/`
- 依存禁止: `src/cli/`, `src/services/`（上位レイヤーへの依存禁止）

**例**:
```
src/storage/
├── FileStorage.ts
└── ConfigStorage.ts
```

---

### `src/types/` （共通型定義）

**役割**: 複数レイヤーで共有する型・インターフェース・列挙型の定義。

**配置ファイル**:
- `task.ts`: `Task`, `TaskStatus`, `TaskPriority`, `StatusChange` の型定義
- `config.ts`: `Config` の型定義
- `input.ts`: コマンド入力オプション型（`CreateTaskInput`, `TaskFilter` 等）

**命名規則**:
- ファイル名: kebab-case または ドメイン名
- 型・インターフェース名: PascalCase

**依存関係**:
- 依存可能: なし（他レイヤーに依存しない）
- 依存禁止: `src/cli/`, `src/services/`, `src/storage/`

**例**:
```
src/types/
├── task.ts
├── config.ts
└── input.ts
```

---

### `src/index.ts` （エントリーポイント）

**役割**: Commander.jsのルートプログラム定義、全サブコマンドの登録、CLIの起動。

**配置内容**:
- Commander.jsの `program` 定義
- 各コマンドの `program.command()` 登録
- `program.parse(process.argv)` の呼び出し

---

### `tests/` （テストコード）

#### `tests/unit/`

**役割**: 各クラスのメソッドを単独でテスト（外部依存はモック）

**構造**: `src/` と同じディレクトリ階層を持つ

```
tests/unit/
├── services/
│   ├── TaskManager.test.ts
│   ├── GitManager.test.ts
│   └── GitHubManager.test.ts
└── storage/
    ├── FileStorage.test.ts
    └── ConfigStorage.test.ts
```

**命名規則**: `[対象クラス名].test.ts`

#### `tests/integration/`

**役割**: 複数コンポーネント間の連携を実際のファイルシステム・Gitリポジトリを使って検証

```
tests/integration/
├── task-crud.test.ts       # タスクCRUDの一連フロー
├── task-git-flow.test.ts   # task start → done のGit連携フロー
└── backup-restore.test.ts  # バックアップ・復元フロー
```

**命名規則**: `[機能名]-[テスト種別].test.ts`（kebab-case）

#### `tests/e2e/`

**役割**: CLIコマンドを `execSync` で実行してエンドツーエンドで検証

```
tests/e2e/
├── basic-workflow.test.ts      # add → list → start → done の基本フロー
├── error-handling.test.ts      # 異常系（不正入力・ファイル破損等）
└── output-format.test.ts       # task list 出力のスナップショットテスト
```

**命名規則**: `[シナリオ名].test.ts`（kebab-case）

---

### `docs/` （ドキュメントディレクトリ）

**配置ドキュメント**:
- `product-requirements.md`: プロダクト要求定義書（PRD）
- `functional-design.md`: 機能設計書
- `architecture.md`: アーキテクチャ設計書
- `repository-structure.md`: リポジトリ構造定義書（本ドキュメント）
- `development-guidelines.md`: 開発ガイドライン
- `glossary.md`: 用語集
- `ideas/`: 壁打ち・ブレインストーミングのメモ（非公式）

---

### `.steering/` （ステアリングファイル）

**役割**: 特定の開発作業における「今回何をするか」を定義する作業単位のドキュメント

**構造**:
```
.steering/
└── [YYYYMMDD]-[task-name]/
    ├── requirements.md    # 今回の作業の要求内容
    ├── design.md          # 変更内容の設計
    └── tasklist.md        # タスクリスト
```

**命名規則**: `20250115-add-user-profile` 形式

---

## ファイル配置規則

### ソースファイル

| ファイル種別 | 配置先 | 命名規則 | 例 |
|------------|--------|---------|-----|
| CLIコマンド | `src/cli/commands/` | kebab-case | `add.ts`, `list.ts` |
| 表示ロジック | `src/cli/display/` | kebab-case | `table.ts`, `colors.ts` |
| サービスクラス | `src/services/` | PascalCase + Manager | `TaskManager.ts` |
| ストレージクラス | `src/storage/` | PascalCase + Storage | `FileStorage.ts` |
| 共通型定義 | `src/types/` | kebab-case またはドメイン名 | `task.ts`, `input.ts` |

### テストファイル

| テスト種別 | 配置先 | 命名規則 | 例 |
|-----------|--------|---------|-----|
| ユニットテスト | `tests/unit/` | `[対象].test.ts` | `TaskManager.test.ts` |
| 統合テスト | `tests/integration/` | `[機能]-[種別].test.ts` | `task-crud.test.ts` |
| E2Eテスト | `tests/e2e/` | `[シナリオ].test.ts` | `basic-workflow.test.ts` |

### 設定ファイル（プロジェクトルート）

| ファイル | 用途 |
|---------|------|
| `tsconfig.json` | TypeScriptコンパイル設定 |
| `jest.config.ts` | Jestテスト設定 |
| `eslint.config.js` | ESLint静的解析設定 |
| `.prettierrc` | Prettierフォーマット設定 |
| `package.json` | npmパッケージ・スクリプト定義 |

---

## 命名規則

### ディレクトリ名

- **レイヤーディレクトリ**: 複数形、kebab-case（例: `commands/`, `services/`, `storage/`）
- **機能グループ**: kebab-case（例: `task-management/`）

### ファイル名

- **サービス・ストレージクラス**: PascalCase + 役割接尾辞（例: `TaskManager.ts`, `FileStorage.ts`）
- **CLIコマンド・表示**: kebab-case（例: `add.ts`, `table.ts`）
- **型定義**: kebab-case（例: `task.ts`, `input.ts`）
- **テストファイル**: `[対象].test.ts`

### クラス・インターフェース名

- **クラス**: PascalCase（例: `TaskManager`, `FileStorage`）
- **インターフェース**: PascalCase（例: `Task`, `Config`, `CreateTaskInput`）
- **型エイリアス**: PascalCase（例: `TaskStatus`, `TaskPriority`）

---

## 依存関係のルール

### レイヤー間の依存（一方向のみ許可）

```
src/cli/     →   src/services/   →   src/storage/
                     ↓
                src/types/（全レイヤーから参照可能）
```

**禁止される依存**:
- `src/storage/` → `src/services/` または `src/cli/`（❌）
- `src/services/` → `src/cli/`（❌）
- `src/types/` → 他レイヤー（❌）

### 循環依存の回避

サービス間で相互に依存が発生した場合は、共通処理を `src/types/` のインターフェースに抽出し、依存方向を統一する。

---

## 除外設定

### `.gitignore`

```
node_modules/
dist/
.task/
*.log
.DS_Store
coverage/
```

**注意**: `.task/` は GitHub Token を含む可能性があるため必ず除外。`task init` 実行時に自動追記される。

### `.prettierignore` / `.eslintignore`

```
dist/
node_modules/
coverage/
.steering/
```

---

## スケーリング戦略

### 機能の追加方針

| 規模 | 配置方針 | 例 |
|------|---------|-----|
| 小規模（1〜2ファイル） | 既存ディレクトリに追加 | `src/cli/commands/calendar.ts` を追加 |
| 中規模（3〜9ファイル） | レイヤー内にサブディレクトリ作成 | `src/services/github/` を作成しPR・Issues・Auth等を分割 |
| 大規模（10ファイル以上） | 独立したモジュールとして `src/modules/` 以下に分離 | `src/modules/team/` にチーム機能を集約 |

### ファイルサイズの管理

- 1ファイル **300行以下**を推奨
- 300〜500行: リファクタリングを検討
- 500行以上: 責務に応じて分割（例: `TaskManager.ts` → `TaskManager.ts` + `TaskValidator.ts`）
