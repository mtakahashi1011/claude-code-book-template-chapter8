# プロジェクト用語集 (Glossary)

## 概要

このドキュメントは、TaskCLI プロジェクト内で使用される用語の定義を管理します。

**更新日**: 2026-05-07

---

## ドメイン用語

プロジェクト固有のビジネス概念・機能に関する用語。

### タスク (Task)

**定義**: ユーザーが完了すべき作業の単位。

**説明**: タスクはTaskCLIの中心概念。連番のID・タイトル・ステータス・優先度・Gitブランチ名・期限・ステータス履歴を持つ。ローカルの `.task/tasks.json` に保存され、Git管理外として扱われる。

**関連用語**: [タスクステータス](#タスクステータス)、[タスク優先度](#タスク優先度)、[ブランチ紐付け](#ブランチ紐付け)

**使用例**:
- 「タスクを追加する」: `task add "タイトル"` で新しいタスクをシステムに登録する
- 「タスクを開始する」: `task start [id]` でGitブランチを作成し作業を始める
- 「タスクを完了する」: `task done [id]` でステータスを `completed` に変更する

**英語表記**: Task

---

### タスクステータス (Task Status)

**定義**: タスクの進行状態を示す4段階の列挙型。

**取りうる値**:

| ステータス | 日本語 | 意味 | 初期状態 |
|----------|--------|------|---------|
| `open` | 未着手 | 作成されたが、まだ作業を開始していない | ✅（デフォルト） |
| `in_progress` | 作業中 | `task start` で作業を開始した状態 | - |
| `completed` | 完了 | `task done` で完了した状態 | - |
| `archived` | アーカイブ | `task archive` で非表示にした状態 | - |

**状態遷移図**:
```mermaid
stateDiagram-v2
    [*] --> open : task add
    open --> in_progress : task start
    in_progress --> completed : task done
    open --> archived : task archive
    completed --> archived : task archive
```

**ビジネスルール**:
- `task list` はデフォルトで `archived` を非表示（`--all` で表示可能）
- `open` → `completed` の直接遷移は禁止（`task start` → `task done` の順が必要）

**実装**: `src/types/task.ts` の `TaskStatus` 型

---

### タスク優先度 (Task Priority)

**定義**: タスクの重要度を示す3段階の指標。

**取りうる値**:

| 優先度 | 意味 | CLI表示色 |
|--------|------|----------|
| `high` | 高：緊急対応が必要 | 赤色 |
| `medium` | 中：計画的に対応（デフォルト） | 黄色 |
| `low` | 低：時間のある時に対応 | 青色 |

**使用例**:
```bash
task add "セキュリティ脆弱性の修正" --priority high
task list --sort priority
```

**英語表記**: Task Priority

---

### ブランチ紐付け (Branch Association)

**定義**: タスクとGitブランチを1対1で対応させる仕組み。

**説明**: `task start [id]` を実行すると、タスクIDとタイトルから自動でブランチ名が生成され、ローカルブランチが作成される。ブランチ名は `feature/task-{id}-{title-in-kebab-case}` の形式。タスクの `branchName` フィールドにブランチ名が記録される。

**関連用語**: [ブランチ命名規則](#ブランチ命名規則)

**使用例**:
```bash
task start 1
# → feature/task-1-user-authentication ブランチが作成される
# → タスク #1 の status が in_progress になる
# → タスク #1 の branchName に "feature/task-1-user-authentication" が保存される
```

---

### ブランチ命名規則 (Branch Naming Convention)

**定義**: `task start` 実行時にブランチ名を自動生成するルール。

**フォーマット**: `feature/task-{id}-{slug}`

**変換ルール**:
1. タイトルをすべて小文字に変換
2. スペース・記号を `-` に置換
3. 日本語文字は除去（英語部分のみ使用）
4. 先頭・末尾の `-` を除去、連続 `-` を単一に圧縮
5. 50文字で切り捨て

**変換例**:
| タイトル | 生成されるブランチ名 |
|---------|-------------------|
| `"Add user authentication"` | `feature/task-1-add-user-authentication` |
| `"Fix bug in login endpoint"` | `feature/task-2-fix-bug-in-login-endpoint` |
| `"ユーザー認証機能"` | `feature/task-3`（日本語のみの場合はIDのみ） |

---

### コンテキストスイッチ (Context Switch)

**定義**: 作業中にターミナルからGUI（ブラウザ等）に画面を切り替える行為。

**説明**: TaskCLIが解決する主要な課題。開発者はターミナルとTrello/Notionを1日20回以上行き来することで集中力が途切れる。TaskCLIはターミナルだけでタスク管理を完結させることでこれを排除する。

**英語表記**: Context Switch

---

### 作業中タスク (Current Task)

**定義**: `task start` で開始し、現在作業中のタスク。同時に1つのみ存在できる。

**説明**: `task start` を実行すると現在のタスクIDが `.task/config.json` の `currentTaskId` に保存される。`task current` で確認できる。

**使用例**:
```bash
task start 3
task current
# → タスク #3: バグ修正 (in_progress)
```

---

## 技術用語

### Commander.js

**定義**: Node.jsでCLIアプリケーションを構築するためのフレームワーク。

**本プロジェクトでの用途**: `task add / list / start / done` 等のサブコマンド定義、オプション（`--priority`, `--due`）のパース。`src/index.ts` でルートプログラムを定義し、`src/cli/commands/` の各コマンドを登録する。

**バージョン**: ^12.0.0

**設定ファイル**: `src/index.ts`

**関連ドキュメント**: [アーキテクチャ設計書](./architecture.md#フレームワークライブラリ)

---

### simple-git

**定義**: Node.jsからGitコマンドを操作するためのライブラリ。

**本プロジェクトでの用途**: `task start` でのブランチ作成・切り替え（`checkoutLocalBranch`）、Gitリポジトリの存在確認（`checkIsRepo`）、既存ブランチの確認。

**バージョン**: ^3.0.0

**実装箇所**: `src/services/GitManager.ts`

---

### Octokit REST

**定義**: GitHub REST API の公式Node.jsクライアントライブラリ。

**本プロジェクトでの用途**: `task done --pr` でのPull Request自動作成、`task sync` でのGitHub Issues同期・インポート。Personal Access Tokenによる認証。

**バージョン**: ^20.0.0

**実装箇所**: `src/services/GitHubManager.ts`

---

### Jest

**定義**: JavaScript/TypeScriptのテストフレームワーク。

**本プロジェクトでの用途**: ユニットテスト・統合テスト・E2Eテストの実行。ts-jest でTypeScriptを直接実行。スナップショットテストで `task list` の出力フォーマットを検証。

**バージョン**: ^29.0.0

**設定ファイル**: `jest.config.ts`

**関連ドキュメント**: [開発ガイドライン](./development-guidelines.md#テスト戦略)

---

### chalk

**定義**: Node.jsのターミナルカラー出力ライブラリ。

**本プロジェクトでの用途**: タスク一覧のステータス色分け（`open`=白 / `in_progress`=黄 / `completed`=緑 / `archived`=グレー）、優先度色分け（`high`=赤 / `medium`=黄 / `low`=青）、エラーメッセージの赤色表示。

**バージョン**: ^5.0.0（ESMのみ対応。CommonJSを使う場合はv4を使用）

---

## 略語・頭字語

### CLI

**正式名称**: Command Line Interface

**意味**: コマンドライン（ターミナル）から操作するインターフェース。マウス操作不要。

**本プロジェクトでの使用**: TaskCLIのメインインターフェース。ユーザーは `task add / list / start / done` 等のコマンドでタスクを操作する。

**実装**: `src/cli/` ディレクトリ

---

### CRUD

**正式名称**: Create, Read, Update, Delete

**意味**: データの基本4操作（作成・読み取り・更新・削除）。

**本プロジェクトでの使用**: タスクの基本操作（`task add` / `task show` / `task list` / `task delete`）を指す。`TaskManager` クラスがCRUD操作を提供する。

---

### PR

**正式名称**: Pull Request

**意味**: GitHubでブランチのマージを依頼する機能。コードレビューの単位。

**本プロジェクトでの使用**: `task done [id]` 実行時に GitHub API経由でPRを自動作成できる。作成されたPRのURLがターミナルに表示される。

---

### PAT

**正式名称**: Personal Access Token

**意味**: GitHub APIへのアクセスに使用する認証トークン。

**本プロジェクトでの使用**: `task sync` / `task done --pr` 等のGitHub連携機能で必要。`.task/config.json` に保存（パーミッション `600`）または環境変数 `TASKCLI_GITHUB_TOKEN` で設定。

---

### KPI

**正式名称**: Key Performance Indicator

**意味**: 重要業績評価指標。目標達成度を測定する定量的な指標。

**本プロジェクトでの使用**: PRDの成功指標（WAU 50人・継続率60%・GitHub Stars 500等）を指す。

---

## アーキテクチャ用語

### レイヤードアーキテクチャ (Layered Architecture)

**定義**: システムを役割ごとに複数の層（レイヤー）に分割し、上位層から下位層への一方向の依存関係を持たせる設計パターン。

**本プロジェクトでの適用**:
```
CLIレイヤー (src/cli/)
    ↓ ユーザー入力の受付・表示
サービスレイヤー (src/services/)
    ↓ ビジネスロジック・Git/GitHub操作
データレイヤー (src/storage/)
    ↓ JSONファイルへの永続化
```

**依存方向のルール**:
- ✅ CLIレイヤー → サービスレイヤー
- ✅ サービスレイヤー → データレイヤー
- ❌ データレイヤー → サービスレイヤー（禁止）
- ❌ サービスレイヤー → CLIレイヤー（禁止）

**関連ドキュメント**: [アーキテクチャ設計書](./architecture.md#アーキテクチャパターン)

---

### タスクデータストア (Task Data Store)

**定義**: タスクデータを永続化するローカルファイル群。`.task/` ディレクトリ以下に配置される。

**構成**:
```
.task/
├── tasks.json        # タスクデータ本体
├── config.json       # GitHub Token・現在作業中タスクID等
└── backups/          # 変更前の自動バックアップ（最新10世代）
    └── tasks-{timestamp}.json
```

**セキュリティ**: `.gitignore` により Git管理対象外。GitHub Tokenを含む `config.json` はパーミッション `600` で保護。

---

### ステアリングファイル (Steering File)

**定義**: 特定の開発作業における「今回何をするか」を定義する作業単位の一時ドキュメント。

**配置**: `.steering/[YYYYMMDD]-[task-name]/` ディレクトリ

**構成**:
```
.steering/
└── 20260507-add-github-sync/
    ├── requirements.md   # 今回の作業の要求内容
    ├── design.md         # 実装アプローチ
    └── tasklist.md       # 具体的なタスクリスト
```

**関連用語**: [永続ドキュメント](#永続ドキュメント)

---

### 永続ドキュメント (Persistent Document)

**定義**: プロジェクト全体の「何を作るか」「どう作るか」を定義する長期保存のドキュメント。

**配置**: `docs/` ディレクトリ

**一覧**:
- `product-requirements.md`: PRD
- `functional-design.md`: 機能設計書
- `architecture.md`: アーキテクチャ設計書
- `repository-structure.md`: リポジトリ構造定義書
- `development-guidelines.md`: 開発ガイドライン
- `glossary.md`: 用語集（本ドキュメント）

**関連用語**: [ステアリングファイル](#ステアリングファイル)

---

## データモデル用語

### Task エンティティ

**定義**: タスクを表すデータモデル。`.task/tasks.json` に配列で保存される。

**主要フィールド**:
- `id`: 連番ID（1から始まる、削除しても欠番になる）
- `title`: タスクタイトル（1〜200文字）
- `status`: タスクステータス（`open` / `in_progress` / `completed` / `archived`）
- `priority`: 優先度（`high` / `medium` / `low`、デフォルト `medium`）
- `branchName`: 紐付けられたGitブランチ名（`task start` で設定）
- `dueDate`: 期限（YYYY-MM-DD形式、オプション）
- `statusHistory`: ステータス変更履歴の配列（変更のたびに追記）
- `githubIssueNumber`: 連携しているGitHub Issueの番号（オプション）

**実装**: `src/types/task.ts` の `Task` インターフェース

---

### Config エンティティ

**定義**: TaskCLIの設定を保持するデータモデル。`.task/config.json` に保存される。

**主要フィールド**:
- `currentTaskId`: 現在作業中のタスクID（`task start` で設定、`task done` でクリア）
- `github.token`: GitHub Personal Access Token
- `github.owner`: GitHubリポジトリのオーナー名
- `github.repo`: GitHubリポジトリ名

**セキュリティ**: ファイルパーミッション `600`（オーナーのみ読み書き可）。`TASKCLI_GITHUB_TOKEN` 環境変数が設定されている場合はそちらを優先使用。

**実装**: `src/types/config.ts` の `Config` インターフェース

---

## エラー・例外

### TaskNotFoundError

**クラス名**: `TaskNotFoundError`

**発生条件**: 指定されたIDのタスクが `.task/tasks.json` に存在しない場合。

**エラーメッセージ**: `タスク #[id] が見つかりません`

**対処方法**:
- ユーザー: `task list` でIDを確認する
- 開発者: `FileStorage.load()` の戻り値を確認する

**実装箇所**: `src/types/errors.ts`

---

### ValidationError

**クラス名**: `ValidationError`

**発生条件**: ユーザー入力が制約を違反した場合（タイトルが空・200文字超、無効な優先度値、無効な日付形式等）。

**エラーメッセージ形式**: `[具体的なエラー内容]。[対処方法]`（例: `タイトルは1〜200文字で入力してください`）

**対処方法**:
- ユーザー: エラーメッセージに従って入力を修正する
- 開発者: `field` プロパティで問題のあるフィールドを特定する

**実装箇所**: `src/types/errors.ts`

---

### GitNotFoundError

**クラス名**: `GitNotFoundError`

**発生条件**: `task start` / `task sync` 等のGit依存コマンドをGitリポジトリ外で実行した場合。

**エラーメッセージ**: `Gitリポジトリが見つかりません。git init を実行してください`

**対処方法**:
- ユーザー: カレントディレクトリで `git init` を実行するか、Gitリポジトリ内に移動する

**実装箇所**: `src/types/errors.ts`

---

### GitHubAuthError

**クラス名**: `GitHubAuthError`

**発生条件**: GitHub Personal Access Tokenが未設定、または無効な場合。

**エラーメッセージ**: `GitHub認証に失敗しました。task config --token [TOKEN] で設定してください`

**対処方法**:
- ユーザー: `task config --token [TOKEN]` でPATを設定するか、`TASKCLI_GITHUB_TOKEN` 環境変数を設定する

**実装箇所**: `src/types/errors.ts`

---

## 索引

### あ行
- [アーキテクチャ用語 > レイヤードアーキテクチャ](#レイヤードアーキテクチャ-layered-architecture)
- [永続ドキュメント](#永続ドキュメント-persistent-document)

### か行
- [コンテキストスイッチ](#コンテキストスイッチ-context-switch)
- [コンフィグ（Config エンティティ）](#config-エンティティ)

### さ行
- [作業中タスク](#作業中タスク-current-task)
- [ステアリングファイル](#ステアリングファイル-steering-file)

### た行
- [タスク](#タスク-task)
- [タスクステータス](#タスクステータス-task-status)
- [タスクデータストア](#タスクデータストア-task-data-store)
- [タスク優先度](#タスク優先度-task-priority)
- [Task エンティティ](#task-エンティティ)

### は行
- [ブランチ紐付け](#ブランチ紐付け-branch-association)
- [ブランチ命名規則](#ブランチ命名規則-branch-naming-convention)

### A-Z
- [chalk](#chalk)
- [CLI](#cli)
- [Commander.js](#commanderjs)
- [CRUD](#crud)
- [GitHubAuthError](#githubauthError)
- [GitNotFoundError](#gitnotfounderror)
- [Jest](#jest)
- [KPI](#kpi)
- [Octokit REST](#octokit-rest)
- [PAT](#pat)
- [PR](#pr)
- [simple-git](#simple-git)
- [TaskNotFoundError](#tasknotfounderror)
- [ValidationError](#validationerror)
