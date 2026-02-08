#!/bin/bash

set -e

echo " Deploying Lumen App to DEV Environment..."

# -------------------------------
# Variables
# -------------------------------
VERSION=${1:-$(date +%Y%m%d-%H%M%S)}
IMAGE_NAME="lumen-app-dev:$VERSION"
IMAGE_TAR="lumen-app.tar"
FRONTEND_IMAGE_NAME="lumen-frontend-dev:$VERSION"
FRONTEND_IMAGE_TAR="lumen-frontend.tar"
VPS_USER="mightymig"
VPS_IP="103.103.23.210"
APP_PORT="5000"
FRONTEND_PORT="32770"

# -------------------------------
# Load & Convert .env.dev to `-e VAR="..."` flags
# -------------------------------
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

# -------------------------------
# Build Docker image
# -------------------------------
echo " Building image: $IMAGE_NAME..."
docker build --platform linux/amd64 -t "$IMAGE_NAME" -f Dockerfile .

# -------------------------------
# Build Frontend Docker Image
# -------------------------------
echo "⚙️ Building Frontend image: $FRONTEND_IMAGE_NAME..."
docker build --platform linux/amd64 -t "$FRONTEND_IMAGE_NAME" -f ims-fe/Dockerfile ./ims-fe

# -------------------------------
# Save & Copy to VPS
# -------------------------------
echo " Saving image to tarball..."
docker save -o "$IMAGE_TAR" "$IMAGE_NAME"
docker save -o "$FRONTEND_IMAGE_TAR" "$FRONTEND_IMAGE_NAME"

echo " Copying image to VPS via SCP..."
scp "$IMAGE_TAR" "$FRONTEND_IMAGE_TAR" "$VPS_USER@$VPS_IP:~"
# -------------------------------
# SSH into VPS and run container
# -------------------------------
echo " Deploying on VPS..."

ssh "$VPS_USER@$VPS_IP" bash <<EOF
  echo " Loading Docker image..."
  docker load -i ~/$IMAGE_TAR

  echo " Loading frontend image..."
  docker load -i ~/$FRONTEND_IMAGE_TAR

  echo " Cleaning up tarball..."
  rm -f ~/$IMAGE_TAR ~/$FRONTEND_IMAGE_TAR

  echo " Replacing old container..."
  docker stop lumen-app-dev 2>/dev/null || true
  docker stop lumen-frontend-dev 2>/dev/null || true
  docker rm lumen-app-dev 2>/dev/null || true
  docker rm lumen-frontend-dev 2>/dev/null || true

  echo " Running new container..."
  docker run -d \
    --name lumen-app-dev \
    -p $APP_PORT:8000 \
    --restart unless-stopped \
    --network lumen_network-dev \
    $ENV_FLAGS \
    $IMAGE_NAME

  echo " Starting Frontend container..."
  docker run -d \
    --name lumen-frontend-dev \
    -p $FRONTEND_PORT:3000 \
    --restart unless-stopped \
    --network lumen_network-dev \
    -e PASSPORT_LOGIN_ENDPOINT=https://staging.mig.id/api/v1/oauth/token \
    -e NEXT_PUBLIC_BACKEND_URL=https://staging.mig.id/api/ \
    -e INTERNAL_API_BASE=http://app:5000 \
    -e NEXT_PUBLIC_STATIC_ASSETS_URL="https://cdn.mig.id/" \
    -e NEXT_PUBLIC_G_RECAPTCHA_CID=6LexeX0hAAAAADBTT417v4B7pFbxdaGod1Ci3VkL \
    -e NEXT_PUBLIC_ANALYTICS=G-Z3QKTGMWS5 \
    $FRONTEND_IMAGE_NAME

  echo "🕵️Health check..."
  sleep 5
  curl -f http://localhost:$APP_PORT/health-check || echo "⚠️ealth check failed"
EOF

# -------------------------------
# Cleanup local tarball
# -------------------------------
echo "Deleting local image tarball..."
rm -f "$IMAGE_TAR"

# -------------------------------
# Done!
# -------------------------------
echo "Deployed to http://$VPS_IP:$APP_PORT"
echo "Frontend running at: http://$VPS_IP:$FRONTEND_PORT"
echo "ssh $VPS_USER@$VPS_IP 'docker logs lumen-app-dev'"
echo "curl http://$VPS_IP:$APP_PORT/health-check"
