FROM node:22.17.1-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY tsconfig*.json ./
COPY nest-cli.json ./

COPY apps/admin-portal ./apps/admin-portal
COPY libs ./libs

RUN npm ci
RUN npx nest build admin-portal


FROM node:22.17.1-alpine

RUN apk add --no-cache tini curl

WORKDIR /app

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/package*.json ./
COPY --from=builder --chown=nodejs:nodejs /app/apps/admin-portal/views ./views
COPY --from=builder --chown=nodejs:nodejs /app/apps/admin-portal/public ./public

# Make sure your app actually listens on 3001 OR change this to match your real port.
EXPOSE 3001

# Healthcheck should hit the same port your app listens on.
# If your app runs on 3001, change localhost:4001 -> localhost:3001
HEALTHCHECK --interval=30s --timeout=3s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

USER nodejs

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/apps/admin-portal/main"]