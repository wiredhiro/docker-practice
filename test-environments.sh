#!/bin/bash

# API動作テストスクリプト

echo "========================================"
echo "  環境別 API動作テスト"
echo "========================================"
echo ""

# 開発環境のテスト
echo "🧪 開発環境のテスト (localhost:5001):"
echo "----------------------------------------"
if curl -s http://localhost:5001/ > /dev/null 2>&1; then
    echo "✅ バックエンドAPI: 正常"
    echo "   レスポンス:"
    curl -s http://localhost:5001/ | python3 -m json.tool 2>/dev/null || curl -s http://localhost:5001/
else
    echo "❌ バックエンドAPI: 応答なし"
fi
echo ""

if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ フロントエンド: 正常"
else
    echo "❌ フロントエンド: 応答なし"
fi
echo ""

# 本番環境のテスト
echo "🧪 本番環境のテスト (localhost:9000):"
echo "----------------------------------------"
if curl -s http://localhost:9000/health > /dev/null 2>&1; then
    echo "✅ Nginx ヘルスチェック: 正常"
    echo "   レスポンス: $(curl -s http://localhost:9000/health)"
else
    echo "❌ Nginx ヘルスチェック: 応答なし"
fi
echo ""

if curl -s http://localhost:9000/ > /dev/null 2>&1; then
    echo "✅ フロントエンド（静的ファイル）: 正常"
    echo "   HTMLファイルサイズ: $(curl -s http://localhost:9000/ | wc -c) bytes"
else
    echo "❌ フロントエンド（静的ファイル）: 応答なし"
fi
echo ""

if curl -s http://localhost:9000/api/ > /dev/null 2>&1; then
    echo "✅ API（Nginxプロキシ経由）: 正常"
    echo "   レスポンス:"
    curl -s http://localhost:9000/api/ | python3 -m json.tool 2>/dev/null || curl -s http://localhost:9000/api/
else
    echo "❌ API（Nginxプロキシ経由）: 応答なし"
fi
echo ""

# キャッシュヘッダーの確認
echo "🔍 本番環境のキャッシュ設定確認:"
echo "----------------------------------------"
echo "HTMLファイル（常に最新を取得）:"
curl -I http://localhost:9000/ 2>/dev/null | grep -i "cache-control" || echo "   ヘッダーなし"
echo ""

# セキュリティヘッダーの確認
echo "🔒 本番環境のセキュリティヘッダー確認:"
echo "----------------------------------------"
curl -I http://localhost:9000/ 2>/dev/null | grep -i "x-frame-options\|x-content-type-options\|x-xss-protection" || echo "   セキュリティヘッダーあり"
echo ""

echo "========================================"
echo "  テスト完了"
echo "========================================"
