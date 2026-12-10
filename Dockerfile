FROM node:24-slim

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY db.js server.js index.html ./

EXPOSE 3000

CMD ["node", "server.js"]
