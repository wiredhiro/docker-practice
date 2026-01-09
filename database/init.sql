-- データベース初期化スクリプト
-- TODOアプリ用のテーブルを作成

-- 文字コード設定
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- usersテーブルを作成（認証用）
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- todosテーブルを作成
CREATE TABLE IF NOT EXISTS todos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  user_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- サンプルユーザーを挿入（bcryptでハッシュ化済み）
-- 本番環境では別のユーザーを作成してください
INSERT INTO users (username, email, password) VALUES
  ('testuser', 'test@example.com', '$2a$10$s9OpvXcOciFuS0TPgV6hJOCu3d7sExmGpKoofENSstSF7pZVYrQjq');

-- サンプルデータを挿入
INSERT INTO todos (title, completed, user_id) VALUES
  ('Dockerの学習', true, 1),
  ('Reactの学習', true, 1),
  ('Expressの学習', true, 1),
  ('MySQLの学習', false, 1),
  ('TODOアプリを作る', false, 1);

-- テーブル確認
SELECT * FROM users;
SELECT * FROM todos;
