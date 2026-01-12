# Docker 学習プロジェクト - TODO アプリ

Docker、React、Express、MySQL、JWT 認証、Nginx を使った本格的なフルスタックアプリケーション

## 🎯 プロジェクト概要

このプロジェクトは、Docker を使ったモダンな Web アプリケーション開発を学ぶための教材です。

### 技術スタック

- **フロントエンド**: React 18
- **バックエンド**: Node.js + Express
- **データベース**: MySQL 8.0
- **認証**: JWT (JSON Web Tokens) + bcrypt
- **リバースプロキシ**: Nginx
- **コンテナ**: Docker + Docker Compose

### 機能

- ✅ ユーザー登録とログイン（JWT 認証）
- ✅ TODO の作成、編集、削除、完了切り替え
- ✅ ユーザーごとの TODO 管理
- ✅ 本番環境対応（Nginx + 静的ファイル配信）
- ✅ デモモード（読み取り専用モード）

---

## 📁 プロジェクト構成

```
docker-practice/
│
├── frontend/                   # Reactアプリケーション
│   ├── src/
│   │   ├── App.js             # メインコンポーネント
│   │   └── App.css            # スタイル
│   ├── Dockerfile             # 開発用Dockerfile
│   └── Dockerfile.prod        # 本番用Dockerfile
│
├── backend/                    # Express APIサーバー
│   ├── server.js              # メインサーバーファイル
│   ├── database.js            # MySQL接続設定
│   ├── package.json
│   ├── Dockerfile             # 開発用Dockerfile
│   └── Dockerfile.prod        # 本番用Dockerfile
│
├── database/                   # データベース初期化
│   └── init.sql               # テーブル定義とサンプルデータ
│
├── nginx/                      # Nginx設定
│   └── nginx.conf             # 本番用Nginx設定
│
├── docker-compose.yml          # 開発環境設定
├── docker-compose.prod.yml    # 本番環境設定
│
├── .env.example                # 開発環境変数テンプレート
├── .env.production.example     # 本番環境変数テンプレート
│
└── ドキュメント/
    ├── SETUP_GUIDE.md                      # 初期セットアップガイド
    ├── REACT_EXPRESS_SETUP.md              # Express追加ガイド
    ├── API_SETUP_GUIDE.md                  # API実装ガイド
    ├── MYSQL_TODO_SETUP.md                 # MySQL統合ガイド
    ├── ENV_SETUP_GUIDE.md                  # 環境変数管理ガイド
    ├── JWT_AUTH_SETUP.md                   # JWT認証ガイド
    └── PRODUCTION_DEPLOYMENT_GUIDE.md      # 本番デプロイガイド
```

---

## 🚀 クイックスタート

### 環境確認スクリプト

```bash
# 環境の状態を確認
./check-environments.sh

# APIの動作をテスト
./test-environments.sh
```

### 開発環境

```bash
# 1. 環境変数ファイルを作成
cp .env.example .env

# 2. コンテナを起動
docker compose up -d

# 3. ブラウザでアクセス
open http://localhost:3000

# テストアカウント
# Email: test@example.com
# Password: password123
```

### 本番環境

```bash
# 1. 本番用環境変数ファイルを作成
cp .env.production.example .env.production

# 2. 環境変数を編集（パスワード、JWT Secretを変更）
vi .env.production

# 3. Reactアプリをビルド
docker run --rm -v "$(pwd)/frontend:/app" -w /app node:18-alpine sh -c "npm install && REACT_APP_API_URL=/api npm run build"

# 4. 本番環境を起動
docker compose -f docker-compose.prod.yml --env-file .env.production up -d

# 5. ブラウザでアクセス
open http://localhost:9000
```

---

## 🔒 デモモード

デモモードは、アプリケーションを読み取り専用で公開するための機能です。第三者がDBにデータを書き込むことを防ぎながら、アプリの機能を見せることができます。

### デモモードの特徴

- 新規ユーザー登録の無効化
- TODO の追加・編集・削除の無効化
- ログインは可能（テストアカウントで閲覧可能）
- UI にデモモードであることを明示するバナー表示
- テストアカウント情報の自動表示

### デモモードの有効化

#### 開発環境

```bash
# .env ファイルを編集
DEMO_MODE=true

# コンテナを再起動
docker compose down
docker compose up -d
```

#### 本番環境

```bash
# .env.production ファイルを編集
DEMO_MODE=true

# コンテナを再起動
docker compose -f docker-compose.prod.yml --env-file .env.production up -d
```

### デモモードで制限される操作

| 操作 | 通常モード | デモモード |
|------|-----------|-----------|
| ログイン | ✅ | ✅ |
| ログアウト | ✅ | ✅ |
| TODO 一覧表示 | ✅ | ✅ |
| 新規ユーザー登録 | ✅ | ❌ |
| TODO 追加 | ✅ | ❌ |
| TODO 編集（完了切替） | ✅ | ❌ |
| TODO 削除 | ✅ | ❌ |

### テストアカウント

デモモード時は以下のアカウントでログインできます：

- **Email**: test@example.com
- **Password**: password123

---

## 📚 学習ガイド

### 1. Docker の基礎

**ファイル**: `SETUP_GUIDE.md`

- Dockerfile の書き方
- docker-compose の使い方
- コンテナの基本操作

### 2. React + Express 統合

**ファイル**: `REACT_EXPRESS_SETUP.md`, `API_SETUP_GUIDE.md`

- CORS の設定
- REST API の実装
- フロントエンドとバックエンドの連携

### 3. MySQL データベース

**ファイル**: `MYSQL_TODO_SETUP.md`

- MySQL コンテナの設定
- テーブル設計と初期化
- CRUD 操作の実装

### 4. 環境変数管理

**ファイル**: `ENV_SETUP_GUIDE.md`

- .env ファイルの使い方
- セキュリティベストプラクティス
- パスワード管理

### 5. JWT 認証

**ファイル**: `JWT_AUTH_SETUP.md`

- ユーザー登録とログイン
- トークンベース認証
- 保護された API エンドポイント

### 6. 本番環境デプロイ

**ファイル**: `PRODUCTION_DEPLOYMENT_GUIDE.md`

- Nginx リバースプロキシ
- 静的ファイル配信とキャッシュ
- 本番環境のセキュリティ

---

## 🔧 開発環境のコマンド

```bash
# コンテナの起動
docker compose up -d

# ログの確認
docker compose logs -f

# コンテナの停止
docker compose down

# コンテナの再ビルド
docker compose up --build -d

# データベースのリセット（ボリュームも削除）
docker compose down -v
docker compose up -d
```

---

## 🏭 本番環境のコマンド

```bash
# 本番環境の起動
docker compose -f docker-compose.prod.yml --env-file .env.production up -d

# ログの確認
docker compose -f docker-compose.prod.yml logs -f

# コンテナの停止
docker compose -f docker-compose.prod.yml down

# 再デプロイ
docker compose -f docker-compose.prod.yml up --build -d
```

---

## 🛠 トラブルシューティング

### ポート競合エラー

```bash
# 使用中のポートを確認
lsof -i :3000
lsof -i :5001
lsof -i :80

# .envファイルでポートを変更
FRONTEND_PORT=3001
BACKEND_PORT=5002
```

### データベース接続エラー

```bash
# MySQLの起動を確認
docker compose logs db

# バックエンドを再起動
docker compose restart backend
```

### コンテナが起動しない

```bash
# すべてのコンテナを停止
docker compose down

# ボリュームを削除して再起動
docker compose down -v
docker compose up -d
```

---

## 📖 API エンドポイント

### 設定

- `GET /api/config` - アプリ設定取得（デモモード状態など）

### 認証

- `POST /api/auth/register` - ユーザー登録（デモモード時は無効）
- `POST /api/auth/login` - ログイン

### TODO（要認証）

- `GET /api/todos` - TODO 一覧取得
- `GET /api/todos/:id` - TODO 詳細取得
- `POST /api/todos` - TODO 作成（デモモード時は無効）
- `PUT /api/todos/:id` - TODO 更新（デモモード時は無効）
- `PATCH /api/todos/:id/toggle` - 完了状態切り替え（デモモード時は無効）
- `DELETE /api/todos/:id` - TODO 削除（デモモード時は無効）

---

## 🔐 セキュリティ

### 実装済みのセキュリティ対策

- ✅ パスワードの bcrypt ハッシュ化
- ✅ JWT トークン認証（24 時間有効期限）
- ✅ SQL インジェクション対策（プリペアドステートメント）
- ✅ ユーザーごとのデータ分離
- ✅ Nginx セキュリティヘッダー
- ✅ HTTPS 対応準備（本番環境）

### 本番環境での追加推奨事項

- レート制限の実装
- HTTPS/SSL 証明書の設定
- 環境変数の厳重な管理
- 定期的なセキュリティアップデート

---

## 🎓 学習の流れ

1. **SETUP_GUIDE.md** - Docker + React の基礎
2. **REACT_EXPRESS_SETUP.md** - Express API の追加
3. **MYSQL_TODO_SETUP.md** - データベース統合
4. **ENV_SETUP_GUIDE.md** - 環境変数管理
5. **JWT_AUTH_SETUP.md** - 認証機能の実装
6. **PRODUCTION_DEPLOYMENT_GUIDE.md** - 本番デプロイ

---

## 📝 ライセンス

このプロジェクトは学習目的で作成されました。自由に使用、改変してください。

---

## 📞 サポート

各ガイドの「トラブルシューティング」セクションを参照してください。

**Happy Coding! 🚀**
