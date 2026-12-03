import { createCart } from './cart'
import { test, expect } from 'vitest'
import { prisma } from './lib/prisma'

test('createCart creates a cart for a username', async () => {
  const username = 'Francisco BT'
  await prisma.carts.deleteMany()
  await createCart(username)

  const result = await prisma.carts.findFirst({ where: { username } })

  expect(result).toMatchObject({ username })
})
