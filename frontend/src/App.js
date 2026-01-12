import { useState, useEffect } from 'react';
import './App.css';

function App() {
  // 認証状態
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true); // true: ログイン, false: 登録

  // デモモード状態
  const [demoMode, setDemoMode] = useState(false);
  const [demoUser, setDemoUser] = useState(null);

  // フォーム状態
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');

  // TODO状態
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // デモモード設定を取得
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const API_URL = process.env.REACT_APP_API_URL || '/api';
        const response = await fetch(`${API_URL}/config`);
        const data = await response.json();
        setDemoMode(data.demoMode);
        setDemoUser(data.demoUser);
      } catch (error) {
        console.error('Error fetching config:', error);
      }
    };
    fetchConfig();
  }, []);

  // TODOリストを取得
  useEffect(() => {
    if (token) {
      fetchTodos();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchTodos = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || '/api';
      const response = await fetch(`${API_URL}/todos`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401 || response.status === 403) {
        handleLogout();
        return;
      }

      const data = await response.json();
      setTodos(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching todos:', error);
      setError('APIサーバーに接続できません');
      setLoading(false);
    }
  };

  // ログイン処理
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const API_URL = process.env.REACT_APP_API_URL || '/api';
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'ログインに失敗しました');
        return;
      }

      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      setEmail('');
      setPassword('');
    } catch (error) {
      console.error('Error logging in:', error);
      setError('ログインに失敗しました');
    }
  };

  // ユーザー登録処理
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (demoMode) {
      setError('デモモードでは新規登録はできません。テストアカウントでログインしてください。');
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || '/api';
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'ユーザー登録に失敗しました');
        return;
      }

      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser(data.user);
      setEmail('');
      setPassword('');
      setUsername('');
    } catch (error) {
      console.error('Error registering:', error);
      setError('ユーザー登録に失敗しました');
    }
  };

  // ログアウト処理
  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setTodos([]);
    setEmail('');
    setPassword('');
    setUsername('');
  };

  // TODOを追加
  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    if (demoMode) {
      setError('デモモードではTODOの追加はできません');
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || '/api';
      const response = await fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: newTodo })
      });
      const data = await response.json();
      setTodos([data, ...todos]);
      setNewTodo('');
    } catch (error) {
      console.error('Error adding todo:', error);
      setError('TODOの追加に失敗しました');
    }
  };

  // TODOの完了状態を切り替え
  const toggleTodo = async (id) => {
    if (demoMode) {
      setError('デモモードではTODOの更新はできません');
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || '/api';
      const response = await fetch(`${API_URL}/todos/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const updatedTodo = await response.json();
      setTodos(todos.map(todo => todo.id === id ? updatedTodo : todo));
    } catch (error) {
      console.error('Error toggling todo:', error);
      setError('TODOの更新に失敗しました');
    }
  };

  // TODOを削除
  const deleteTodo = async (id) => {
    if (demoMode) {
      setError('デモモードではTODOの削除はできません');
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || '/api';
      await fetch(`${API_URL}/todos/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (error) {
      console.error('Error deleting todo:', error);
      setError('TODOの削除に失敗しました');
    }
  };

  if (loading) {
    return (
      <div className="App">
        <div className="container">
          <p>読み込み中...</p>
        </div>
      </div>
    );
  }

  // デモログイン用のヘルパー関数
  const handleDemoLogin = () => {
    if (demoUser) {
      setEmail(demoUser.email);
      setPassword(demoUser.password);
      setIsLogin(true);
    }
  };

  // 未ログイン時: ログイン/登録フォーム表示
  if (!token) {
    return (
      <div className="App">
        <div className="container">
          {demoMode && (
            <div className="demo-banner">
              <span className="demo-badge">DEMO MODE</span>
              <p>読み取り専用モードで動作しています</p>
            </div>
          )}

          <h1>{isLogin ? '🔐 ログイン' : '📝 ユーザー登録'}</h1>
          <p className="subtitle">Docker + React + Express + MySQL + JWT</p>

          {error && <div className="error">{error}</div>}

          <form onSubmit={isLogin ? handleLogin : handleRegister} className="auth-form">
            {!isLogin && (
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ユーザー名"
                className="input"
                required
              />
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="メールアドレス"
              className="input"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="パスワード（6文字以上）"
              className="input"
              required
            />
            <button type="submit" className="btn btn-primary">
              {isLogin ? 'ログイン' : '登録'}
            </button>
          </form>

          {!demoMode && (
            <p className="toggle-text">
              {isLogin ? 'アカウントをお持ちでない方は' : 'すでにアカウントをお持ちの方は'}
              <button onClick={() => setIsLogin(!isLogin)} className="link-btn">
                {isLogin ? '新規登録' : 'ログイン'}
              </button>
            </p>
          )}

          {demoMode && demoUser && (
            <div className="demo-account">
              <p>テストアカウント</p>
              <p>Email: {demoUser.email}</p>
              <p>Password: {demoUser.password}</p>
              <button onClick={handleDemoLogin} className="btn btn-demo">
                テストアカウントで入力
              </button>
            </div>
          )}

        </div>
      </div>
    );
  }

  // ログイン後: TODOアプリ表示
  return (
    <div className="App">
      <div className="container">
        {demoMode && (
          <div className="demo-banner">
            <span className="demo-badge">DEMO MODE</span>
            <p>読み取り専用モードで動作しています（追加・編集・削除は無効）</p>
          </div>
        )}

        <div className="header">
          <div>
            <h1>📝 TODO リスト</h1>
            <p className="subtitle">ようこそ、{user?.username || 'ユーザー'}さん</p>
          </div>
          <button onClick={handleLogout} className="btn btn-logout">
            ログアウト
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        {/* TODO追加フォーム */}
        <form onSubmit={addTodo} className="add-form">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder={demoMode ? "デモモードでは追加できません" : "新しいTODOを入力..."}
            className="input"
            disabled={demoMode}
          />
          <button type="submit" className="btn btn-add" disabled={demoMode}>
            追加
          </button>
        </form>

        {/* TODOリスト */}
        <div className="todo-list">
          {todos.length === 0 ? (
            <p className="empty">TODOがありません。</p>
          ) : (
            todos.map(todo => (
              <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''} ${demoMode ? 'demo-readonly' : ''}`}>
                <div className="todo-content" onClick={() => !demoMode && toggleTodo(todo.id)}>
                  <input
                    type="checkbox"
                    checked={todo.completed === 1}
                    onChange={() => {}}
                    className="checkbox"
                    disabled={demoMode}
                  />
                  <span className="todo-title">{todo.title}</span>
                </div>
                {!demoMode && (
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="btn btn-delete"
                  >
                    削除
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        <div className="stats">
          <p>全体: {todos.length}件</p>
          <p>完了: {todos.filter(t => t.completed === 1).length}件</p>
          <p>未完了: {todos.filter(t => t.completed === 0).length}件</p>
        </div>
      </div>
    </div>
  );
}

export default App;
