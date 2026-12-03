import { expect, test } from 'vitest'
import { addItem, createCart } from './cart'
import { prisma } from './lib/prisma'

test('createCart creates a cart for a username', async () => {
  const username = 'Francisco BT'
  await createCart(username)

  const result = await prisma.carts.findFirst({ where: { username } })

  expect(result).toMatchObject({ username })
})

test('addItem adds an item to a cart', async () => {
  const username = 'Francisco BT'
  const cart = await createCart(username)

  const result = await addItem(cart.id, 'cheesecake')

  expect(result).toMatchObject({ cartId: cart.id, itemName: 'cheesecake' })
})
