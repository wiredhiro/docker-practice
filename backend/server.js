// Express APIサーバー
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;
const DEMO_MODE = process.env.DEMO_MODE === 'true';

if (!JWT_SECRET) {
  console.error('ERROR: JWT_SECRET environment variable is required');
  process.exit(1);
}

if (DEMO_MODE) {
  console.log('🔒 DEMO MODE: 読み取り専用モードで起動しています');
}

// デモモード用ミドルウェア（書き込み操作をブロック）
const blockInDemoMode = (req, res, next) => {
  if (DEMO_MODE) {
    return res.status(403).json({
      error: 'デモモードでは、この操作は制限されています',
      demoMode: true
    });
  }
  next();
};

// ミドルウェア
app.use(cors()); // CORS対応（Reactからのリクエストを許可）
app.use(express.json()); // JSONパース

// JWT認証ミドルウェア
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: '認証トークンが必要です' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'トークンが無効です' });
    }
    req.user = user; // { userId, username }
    next();
  });
};

// ルート: ヘルスチェック
app.get('/', (req, res) => {
  res.json({
    message: 'API Server is running!',
    timestamp: new Date().toISOString(),
    demoMode: DEMO_MODE
  });
});

// ルート: デモモード状態確認用エンドポイント
app.get('/api/config', (req, res) => {
  res.json({
    demoMode: DEMO_MODE,
    demoUser: DEMO_MODE ? {
      email: 'test@example.com',
      password: 'password123'
    } : null
  });
});

// ルート: メッセージ取得
app.get('/api/message', (req, res) => {
  res.json({
    message: 'Hello from Docker API Server!',
    status: 'success'
  });
});

// ルート: ユーザー一覧（サンプルデータ）
app.get('/api/users', (req, res) => {
  const users = [
    { id: 1, name: '太郎', email: 'taro@example.com' },
    { id: 2, name: '花子', email: 'hanako@example.com' },
    { id: 3, name: '次郎', email: 'jiro@example.com' }
  ];
  res.json(users);
});

// ルート: データ作成（POST例）
app.post('/api/data', (req, res) => {
  const { name, value } = req.body;
  res.json({
    message: 'Data created successfully',
    data: { name, value, id: Date.now() }
  });
});

// ==================== 認証API ====================

// ユーザー登録（デモモードでは無効）
app.post('/api/auth/register', blockInDemoMode, async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // バリデーション
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'すべてのフィールドを入力してください' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'パスワードは6文字以上にしてください' });
    }

    // ユーザーが既に存在するかチェック
    const [existing] = await db.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'ユーザー名またはメールアドレスが既に使用されています' });
    }

    // パスワードをハッシュ化
    const hashedPassword = await bcrypt.hash(password, 10);

    // ユーザーを作成
    const [result] = await db.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword]
    );

    // JWTトークンを生成
    const token = jwt.sign(
      { userId: result.insertId, username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'ユーザー登録が完了しました',
      token,
      user: {
        id: result.insertId,
        username,
        email
      }
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ error: 'ユーザー登録に失敗しました' });
  }
});

// ログイン
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // バリデーション
    if (!email || !password) {
      return res.status(400).json({ error: 'メールアドレスとパスワードを入力してください' });
    }

    // ユーザーを検索
    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'メールアドレスまたはパスワードが正しくありません' });
    }

    const user = users[0];

    // パスワードを検証
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'メールアドレスまたはパスワードが正しくありません' });
    }

    // JWTトークンを生成
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'ログインしました',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({ error: 'ログインに失敗しました' });
  }
});

// ==================== TODOリスト CRUD API ====================

// TODO一覧を取得（認証必要）
app.get('/api/todos', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching todos:', error);
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// TODOを1件取得（認証必要）
app.get('/api/todos/:id', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM todos WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching todo:', error);
    res.status(500).json({ error: 'Failed to fetch todo' });
  }
});

// TODO を作成（認証必要、デモモードでは無効）
app.post('/api/todos', authenticateToken, blockInDemoMode, async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const [result] = await db.query(
      'INSERT INTO todos (title, completed, user_id) VALUES (?, ?, ?)',
      [title, false, req.user.userId]
    );

    const [newTodo] = await db.query('SELECT * FROM todos WHERE id = ?', [result.insertId]);
    res.status(201).json(newTodo[0]);
  } catch (error) {
    console.error('Error creating todo:', error);
    res.status(500).json({ error: 'Failed to create todo' });
  }
});

// TODO を更新（認証必要、デモモードでは無効）
app.put('/api/todos/:id', authenticateToken, blockInDemoMode, async (req, res) => {
  try {
    const { title, completed } = req.body;
    const { id } = req.params;

    const [result] = await db.query(
      'UPDATE todos SET title = ?, completed = ? WHERE id = ? AND user_id = ?',
      [title, completed, id, req.user.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    const [updatedTodo] = await db.query('SELECT * FROM todos WHERE id = ?', [id]);
    res.json(updatedTodo[0]);
  } catch (error) {
    console.error('Error updating todo:', error);
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

// TODO の完了状態を切り替え（認証必要、デモモードでは無効）
app.patch('/api/todos/:id/toggle', authenticateToken, blockInDemoMode, async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      'UPDATE todos SET completed = NOT completed WHERE id = ? AND user_id = ?',
      [id, req.user.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    const [updatedTodo] = await db.query('SELECT * FROM todos WHERE id = ?', [id]);
    res.json(updatedTodo[0]);
  } catch (error) {
    console.error('Error toggling todo:', error);
    res.status(500).json({ error: 'Failed to toggle todo' });
  }
});

// TODO を削除（認証必要、デモモードでは無効）
app.delete('/api/todos/:id', authenticateToken, blockInDemoMode, async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      'DELETE FROM todos WHERE id = ? AND user_id = ?',
      [id, req.user.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    res.json({ message: 'Todo deleted successfully' });
  } catch (error) {
    console.error('Error deleting todo:', error);
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

// サーバー起動
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API Server is running on port ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
});
