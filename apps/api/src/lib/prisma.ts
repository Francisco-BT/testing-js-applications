import { config } from 'dotenv'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../../generated/prisma/client'

// Vitest sets VITEST=true. DOTENV_CONFIG_PATH wins for CLI scripts.
const envPath = process.env.DOTENV_CONFIG_PATH ?? (process.env.VITEST ? '.env.test' : '.env')

config({ path: envPath, quiet: true })

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error(`DATABASE_URL missing (loaded from ${envPath})`)
}

const adapter = new PrismaBetterSqlite3({ url: connectionString })
const prisma = new PrismaClient({ adapter })

/** Wipe all app tables. Raw DELETEs beat per-model deleteMany as the schema grows. */
export async function truncate() {
  // ponytail: SQLite has no TRUNCATE; disable FKs so table order does not matter.
  await prisma.$executeRawUnsafe('PRAGMA foreign_keys = OFF')
  const tables = await prisma.$queryRawUnsafe<{ name: string }[]>(
    `SELECT name FROM sqlite_master
     WHERE type = 'table'
       AND name NOT LIKE 'sqlite_%'
       AND name NOT LIKE '_prisma%'`
  )
  for (const { name } of tables) {
    await prisma.$executeRawUnsafe(`DELETE FROM "${name}"`)
  }
  await prisma.$executeRawUnsafe('PRAGMA foreign_keys = ON')
}

export async function disconnect() {
  await prisma.$disconnect()
}

export { prisma }
