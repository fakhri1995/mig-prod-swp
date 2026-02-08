#!/bin/bash

set -e  # Stop script on any error

echo "Deploying Lumen App to DEV Environment..."

# -------------------------------
# Variables
# -------------------------------
VERSION=${1:-$(date +%Y%m%d-%H%M%S)}
IMAGE_NAME="lumen-app-dev:$VERSION"
IMAGE_TAR="lumen-app.tar"
VPS_USER="mightymig"
VPS_IP="103.103.23.210"
APP_PORT="5000"

# ===============================
# CONVERT .env.dev TO `-e KEY=VAL`
# ===============================
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
ENV_FILE="$SCRIPT_DIR/.env.dev"

ENV_FLAGS=""
if [ -f "$ENV_FILE" ]; then
    echo "✅ Loading $ENV_FILE..."
    set -o allexport
    source "$ENV_FILE"
    set +o allexport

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

# Optional: print preview of ENV_FLAGS
echo "📦 ENV to inject into container:"
echo "$ENV_FLAGS"

# -------------------------------
# Build Docker image locally
# -------------------------------
echo "🔧 Building image $IMAGE_NAME..."
docker build --platform linux/amd64 \ 
  --build-arg NEXT_PUBLIC_BACKEND_URL=https://staging.mig.id/api/ \
  --build-arg PASSPORT_LOGIN_ENDPOINT=https://staging.mig.id/api/v1/oauth/token \
  --build-arg INTERNAL_API_BASE=http://app:5001 \
  --build-arg NEXT_PUBLIC_STATIC_ASSETS_URL=https://cdn.mig.id/ \
  --build-arg NEXT_PUBLIC_G_RECAPTCHA_CID=6LexeX0hAAAAADBTT417v4B7pFbxdaGod1Ci3VkL \
  --build-arg NEXT_PUBLIC_ANALYTICS=G-Z3QKTGMWS5 \
    -t "$IMAGE_NAME" -f Dockerfile .

# -------------------------------
# Save & transfer the Docker image to VPS via SCP
# -------------------------------
echo "📦 Saving image to tarball..."
docker save -o "$IMAGE_TAR" "$IMAGE_NAME"

echo "📤 Copying image to VPS..."
scp "$IMAGE_TAR" "$VPS_USER@$VPS_IP:~/$IMAGE_TAR"

# -------------------------------
# SSH into VPS and run the container
# -------------------------------
echo "Deploying on VPS..."

ssh "$VPS_USER@$VPS_IP" bash <<EOF
  echo "📥 Loading Docker image from tar..."
  docker load -i ~/$IMAGE_TAR

  echo "🧹 Removing image tar from VPS..."
  rm -f ~/$IMAGE_TAR

  echo "🛑 Stopping old container if exists..."
  docker stop lumen-app-dev 2>/dev/null || true
  docker rm lumen-app-dev 2>/dev/null || true

  echo "🚀 Starting new container..."
  docker run -d \
    --name lumen-app-dev \
    -p $APP_PORT:8000 \
    --restart unless-stopped \
    $ENV_FLAGS \
    $IMAGE_NAME

  echo "⏳ Waiting to boot..."
  sleep 5

  echo "🔍 Running health-check..."
  curl -f http://localhost:$APP_PORT/health-check || echo "⚠️ Health check failed"

EOF

# -------------------------------
# Cleanup
# -------------------------------
echo "🧹 Cleaning up local image tar..."
rm -f "$IMAGE_TAR"

# -------------------------------
# Summary
# -------------------------------
echo ""
echo "✅ Deployed to http://$VPS_IP:$APP_PORT"
echo "🔎 ssh $VPS_USER@$VPS_IP 'docker logs lumen-app-dev'"
echo "🔍 curl http://$VPS_IP:$APP_PORT/health-check"
