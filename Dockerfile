FROM oven/bun:1.2

# Install Prisma dependencies (INI YANG HILANG)
RUN apt-get update -y && apt-get install -y \
    openssl \
    ca-certificates \
    libc6

WORKDIR /app

COPY package.json bun.lock ./

RUN bun install

COPY . .

RUN bunx prisma generate

EXPOSE 3002

CMD ["bun", "run", "start"]
