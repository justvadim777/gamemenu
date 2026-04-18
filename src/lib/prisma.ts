// Prisma client — ленивый singleton.
// Prisma 7 работает через driver adapter (pg): URL не задаётся в schema.prisma,
// а передаётся в конструктор. Инстанс создаётся при первом обращении —
// это позволяет `next build` не требовать DATABASE_URL на этапе сборки.
// В dev-режиме переиспользуем инстанс через globalThis, чтобы hot-reload
// Next.js не плодил соединения.

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrisma(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrisma();
  }
  return globalForPrisma.prisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    return Reflect.get(getPrisma(), prop, receiver);
  },
});
