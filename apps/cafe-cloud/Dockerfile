FROM node:22.17.1-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY nest-cli.json ./
COPY tsconfig*.json ./

RUN npm ci --only=production

COPY apps/cafe-cloud ./apps/cafe-cloud
COPY libs ./libs

RUN npx nest build cafe-cloud

FROM node:22.17.1-alpine

RUN apk add --no-cache tini curl

WORKDIR /app

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nodejs:nodejs /app/package*.json ./
COPY --from=builder --chown=nodejs:nodejs /app/apps/cafe-cloud/views ./views
COPY --from=builder --chown=nodejs:nodejs /app/apps/cafe-cloud/public ./public

HEALTHCHECK --interval=30s --timeout=3s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

USER nodejs

EXPOSE 3000

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/apps/cafe-cloud/main"]