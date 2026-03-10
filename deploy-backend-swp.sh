#!/bin/bash
set -e

echo "🚀 Deploying Backend Lumen Service..."

VERSION=${1:-$(date +%Y%m%d-%H%M%S)}
IMAGE_NAME="lumen-app-swp:$VERSION"
IMAGE_TAR="lumen-app-swp.tar"
VPS_USER="mightymig"
VPS_IP="103.103.23.210"
APP_PORT="6001"

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
ENV_FILE="$SCRIPT_DIR/.env.prod.swp"

ENV_FLAGS=""
if [ -f "$ENV_FILE" ]; then
    echo "✅ Loading $ENV_FILE..."
    while IFS='=' read -r key value; do
        [[ -z "$key" || "$key" == \#* ]] && continue
        key=$(echo "$key" | xargs)
        value=$(echo "$value" | sed 's/^ *//; s/ *$//' | sed 's/"/\\"/g')
        ENV_FLAGS+=" -e ${key}=\"${value}\""
    done < <(grep -v '^#' "$ENV_FILE" | grep '=')
else
    echo "❌ File $ENV_FILE not found!"
    exit 1
fi

echo "🛠️ Building Backend Image: $IMAGE_NAME..."
docker build --platform linux/amd64 -t "$IMAGE_NAME" -f Dockerfile .

echo "📦 Saving Docker image to tarball..."
docker save -o "$IMAGE_TAR" "$IMAGE_NAME"

echo "📡 Copying image to VPS..."
scp "$IMAGE_TAR" "$VPS_USER@$VPS_IP:~"

echo "🔧 SSH to VPS and deploying..."
ssh "$VPS_USER@$VPS_IP" bash <<EOF
  docker load -i ~/$IMAGE_TAR
  rm -f ~/$IMAGE_TAR

  docker stop lumen-app-swp 2>/dev/null || true
  docker rm lumen-app-swp 2>/dev/null || true

  docker run -d \
    --name lumen-app-swp \
    -p $APP_PORT:8000 \
    --restart unless-stopped \
    --network lumen_network-swp \
    $ENV_FLAGS \
    $IMAGE_NAME

  sleep 5
  curl -f http://localhost:$APP_PORT/health-check || echo "⚠️ Health check failed"
EOF

echo "🧹 Cleaning local tarball..."
rm -f "$IMAGE_TAR"

echo "✅ Backend Deployed: https://swp.mig.id/api/"
