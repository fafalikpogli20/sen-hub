FROM node:24-slim

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy backend, frontend, logos, and background assets
COPY db.js server.js index.html ./
COPY sen-logo.svg sen-icon.svg ./
COPY bg-executive-teal.jpg bg-minimal-slate.jpg corporate-bg.jpg ./

EXPOSE 3000

CMD ["node", "server.js"]
