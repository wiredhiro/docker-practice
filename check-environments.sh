#!/bin/bash

# 環境確認スクリプト

echo "========================================"
echo "  Docker環境 動作確認スクリプト"
echo "========================================"
echo ""

# 開発環境の確認
echo "📦 開発環境の状態:"
echo "----------------------------------------"
if docker compose ps | grep -q "Up"; then
    echo "✅ 開発環境: 起動中"
    docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
    echo ""
    echo "🌐 アクセスURL:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend:  http://localhost:5001"
else
    echo "❌ 開発環境: 停止中"
fi
echo ""

# 本番環境の確認
echo "🏭 本番環境の状態:"
echo "----------------------------------------"
if docker compose -f docker-compose.prod.yml ps | grep -q "Up"; then
    echo "✅ 本番環境: 起動中"
    docker compose -f docker-compose.prod.yml ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
    echo ""
    echo "🌐 アクセスURL:"
    echo "   Nginx (Frontend + Backend): http://localhost:9000"
else
    echo "❌ 本番環境: 停止中"
fi
echo ""

# 環境切り替えコマンドのヘルプ
echo "========================================"
echo "  環境切り替えコマンド"
echo "========================================"
echo ""
echo "📝 開発環境:"
echo "   起動: docker compose up -d"
echo "   停止: docker compose down"
echo "   ログ: docker compose logs -f"
echo ""
echo "📝 本番環境:"
echo "   起動: docker compose -f docker-compose.prod.yml --env-file .env.production up -d"
echo "   停止: docker compose -f docker-compose.prod.yml down"
echo "   ログ: docker compose -f docker-compose.prod.yml logs -f"
echo ""
echo "========================================"
