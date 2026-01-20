FROM node:20-alpine

# Install build dependencies for sqlite3
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install dependencies and rebuild native modules for the container's architecture
RUN npm install && npm rebuild sqlite3

# Copy the rest of the application
COPY . .

# Build TypeScript
RUN npm run build

EXPOSE 3001

CMD ["npm", "start"]
