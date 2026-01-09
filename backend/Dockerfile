# Node.jsの公式イメージを使用（軽量版）
FROM node:18-alpine

# 作業ディレクトリを設定
WORKDIR /app

# package.jsonとpackage-lock.jsonをコピー
COPY package*.json ./

# 依存関係をインストール
RUN npm install

# アプリケーションのソースコードをコピー
COPY . .

# APIサーバーのポートを公開
EXPOSE 5000

# サーバーを起動
CMD ["npm", "start"]
