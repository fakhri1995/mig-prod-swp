#!/bin/bash
set -e

echo "🎨 Deploying Frontend..."

VERSION=${1:-$(date +%Y%m%d-%H%M%S)}
FRONTEND_IMAGE_NAME="lumen-frontend-swp:$VERSION"
FRONTEND_IMAGE_TAR="lumen-frontend-swp.tar"
VPS_USER="mightymig"
VPS_IP="103.103.23.210"
FRONTEND_PORT="32771"

echo "🛠️ Building Frontend Image: $FRONTEND_IMAGE_NAME..."
# docker build --platform linux/amd64 -t "$FRONTEND_IMAGE_NAME" -f ims-fe/Dockerfile ./ims-fe
docker build --platform linux/amd64 \
  --build-arg NEXT_PUBLIC_BACKEND_URL=https://swp.mig.id/api/ \
  --build-arg PASSPORT_LOGIN_ENDPOINT=https://swp.mig.id/api/v1/oauth/token \
  --build-arg INTERNAL_API_BASE=http://lumen-app-swp:8000 \
  --build-arg NEXT_PUBLIC_STATIC_ASSETS_URL=https://cdn.mig.id/ \
  --build-arg NEXT_PUBLIC_G_RECAPTCHA_CID=6LexeX0hAAAAADBTT417v4B7pFbxdaGod1Ci3VkL \
  --build-arg NEXT_PUBLIC_ANALYTICS=G-Z3QKTGMWS5 \
  -t "$FRONTEND_IMAGE_NAME" \
  -f ims-fe/Dockerfile ./ims-fe

echo "📦 Saving Docker image to tarball..."
docker save -o "$FRONTEND_IMAGE_TAR" "$FRONTEND_IMAGE_NAME"

echo "📡 Copying image to VPS..."
scp "$FRONTEND_IMAGE_TAR" "$VPS_USER@$VPS_IP:~"

echo "🔧 SSH to VPS and deploying frontend..."
ssh "$VPS_USER@$VPS_IP" bash <<EOF
  docker load -i ~/$FRONTEND_IMAGE_TAR
  rm -f ~/$FRONTEND_IMAGE_TAR

  docker stop lumen-frontend-swp 2>/dev/null || true
  docker rm lumen-frontend-swp 2>/dev/null || true

  docker run -d \
    --name lumen-frontend-swp \
    -p $FRONTEND_PORT:3000 \
    --restart unless-stopped \
    --network lumen_network-swp \
    -e NEXT_PUBLIC_BACKEND_URL=https://swp.mig.id/api/ \
    -e PASSPORT_LOGIN_ENDPOINT=https://swp.mig.id/api/v1/oauth/token \
    -e INTERNAL_API_BASE=http://lumen-app-swp:8000 \
    -e NEXT_PUBLIC_STATIC_ASSETS_URL="https://cdn.mig.id/" \
    -e NEXT_PUBLIC_G_RECAPTCHA_CID=6LexeX0hAAAAADBTT417v4B7pFbxdaGod1Ci3VkL \
    -e NEXT_PUBLIC_ANALYTICS=G-Z3QKTGMWS5 \
    -e RABBITMQ_HOST=103.175.216.222 \
    -e RABBITMQ_PORT=5672 \
    -e RABBITMQ_USER=myuser \
    -e RABBITMQ_PASSWORD=6ewgOeO4h8xBnK2 \
    -e RABBITMQ_VHOST=/ \
    -e RABBITMQ_QUEUE=processed_documents \
    -e QUEUE_CONNECTION=rabbitmq \
    $FRONTEND_IMAGE_NAME
EOF

echo "🧹 Cleaning local tarball..."
rm -f "$FRONTEND_IMAGE_TAR"

echo "✅ Frontend Deployed: https://swp.mig.id"


