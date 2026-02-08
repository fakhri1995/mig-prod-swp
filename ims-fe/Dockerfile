#v1
# # ---- Builder Stage ----
# FROM node:22 AS builder
# WORKDIR /app

# COPY package*.json ./
# RUN npm install --force

# # Build-time environment vars for NEXT.JS
# ARG NEXT_PUBLIC_BACKEND_URL
# ARG PASSPORT_LOGIN_ENDPOINT
# ARG INTERNAL_API_BASE
# ARG NEXT_PUBLIC_STATIC_ASSETS_URL
# ARG NEXT_PUBLIC_G_RECAPTCHA_CID
# ARG NEXT_PUBLIC_ANALYTICS

# # Export them so Next.js sees them
# ENV NEXT_PUBLIC_BACKEND_URL=$NEXT_PUBLIC_BACKEND_URL
# ENV PASSPORT_LOGIN_ENDPOINT=$PASSPORT_LOGIN_ENDPOINT
# ENV INTERNAL_API_BASE=$INTERNAL_API_BASE
# ENV NEXT_PUBLIC_STATIC_ASSETS_URL=$NEXT_PUBLIC_STATIC_ASSETS_URL
# ENV NEXT_PUBLIC_G_RECAPTCHA_CID=$NEXT_PUBLIC_G_RECAPTCHA_CID
# ENV NEXT_PUBLIC_ANALYTICS=$NEXT_PUBLIC_ANALYTICS

# COPY . .
# RUN npm run build

# # ---- Runner Stage ----
# FROM node:22 AS runner
# WORKDIR /app

# ENV NODE_ENV=production

# COPY --from=builder /app/package*.json ./
# COPY --from=builder /app/.next ./.next
# COPY --from=builder /app/public ./public
# COPY --from=builder /app/node_modules ./node_modules

# EXPOSE 3000
# CMD ["npm", "run", "start"]

# v dev
# FROM node:22

# WORKDIR /app

# # Step 1: Copy only dependency files
# COPY package*.json ./
# RUN npm install --force

# # Step 3: Copy all source
# COPY . .

# EXPOSE 3000
# CMD ["npm", "run", "dev"]

# ========= Builder =========
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci --force

ARG NEXT_PUBLIC_BACKEND_URL
ARG PASSPORT_LOGIN_ENDPOINT
ARG INTERNAL_API_BASE
ARG NEXT_PUBLIC_STATIC_ASSETS_URL
ARG NEXT_PUBLIC_G_RECAPTCHA_CID
ARG NEXT_PUBLIC_ANALYTICS

ENV NEXT_PUBLIC_BACKEND_URL=$NEXT_PUBLIC_BACKEND_URL
ENV PASSPORT_LOGIN_ENDPOINT=$PASSPORT_LOGIN_ENDPOINT
ENV INTERNAL_API_BASE=$INTERNAL_API_BASE
ENV NEXT_PUBLIC_STATIC_ASSETS_URL=$NEXT_PUBLIC_STATIC_ASSETS_URL
ENV NEXT_PUBLIC_G_RECAPTCHA_CID=$NEXT_PUBLIC_G_RECAPTCHA_CID
ENV NEXT_PUBLIC_ANALYTICS=$NEXT_PUBLIC_ANALYTICS

COPY . .
RUN npm run build

# ========= Runner =========
FROM node:22-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]