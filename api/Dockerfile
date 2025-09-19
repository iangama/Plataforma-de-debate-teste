FROM node:20-bookworm-slim

# deps do sistema (openssl para o Prisma, ca-certificates por segurança)
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates bash \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# instalar deps node
COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund

# prisma client
COPY prisma ./prisma
RUN npx prisma generate

# código da api
COPY src ./src

ENV PORT=4100
EXPOSE 4100

# aplica migrações em runtime e sobe a api
CMD ["bash","-lc","npx prisma migrate deploy && node src/index.js"]
