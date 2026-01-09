# Node.jsの公式イメージを使用（軽量版）
FROM node:18-alpine

# 作業ディレクトリを設定
WORKDIR /app

# package.jsonとpackage-lock.jsonをコピー
# これを先にすることで、依存関係のキャッシュが効率的になる
COPY package*.json ./

# 依存関係をインストール
RUN npm install

# アプリケーションのソースコードをコピー
COPY . .

# Reactの開発サーバーを起動（ポート3000）
EXPOSE 3000

# 開発サーバーを起動
CMD ["npm", "start"]
