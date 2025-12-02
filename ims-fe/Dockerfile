FROM node:22

WORKDIR /app

# Step 1: Copy only dependency files
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Step 3: Copy all source
COPY . .

EXPOSE 3000
CMD ["npm", "run", "dev"]
