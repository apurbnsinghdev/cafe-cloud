FROM node:22.17.1-alpine

RUN apk add --no-cache tini curl

WORKDIR /app

# Install Nest CLI globally for development
RUN npm install -g @nestjs/cli @nestjs/schematics

# Copy package files first (for better caching)
COPY package*.json ./
COPY nest-cli.json ./
COPY tsconfig*.json ./

RUN npm ci

COPY apps/auth-service ./apps/auth-service
COPY libs ./libs

RUN npx prisma generate --schema=libs/shared-database/prisma/schema.prisma

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

USER nodejs

EXPOSE 3002

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["sh", "-c", "npx prisma migrate deploy && npx nest start auth-service --watch"]