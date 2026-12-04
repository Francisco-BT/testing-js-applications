import { afterAll, beforeEach } from 'vitest'
import { disconnect, truncate } from './src/lib/prisma'

beforeEach(async () => {
  await truncate()
})

afterAll(async () => {
  await disconnect()
})
