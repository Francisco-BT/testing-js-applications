import { Cart } from './Cart.js'
import { test, assert } from 'vitest'

test('The addToCart function can add an item to the cart', () => {
  const cart = new Cart()

  cart.addToCart('cheesecake')
  assert.deepStrictEqual(cart.items, ['cheesecake'])
})
