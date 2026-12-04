import { inventory } from './inventoryController'
import { carts, addItemToCart, complianceToItemLimit } from './cartController'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { ApiError } from './api-error'
import logger from './lib/logger'

vi.mock('./lib/logger')

afterEach(() => {
  inventory.clear()
})
afterEach(() => {
  carts.clear()
})

describe('addItemToCart', () => {
  test('adding unavailable items to cart', () => {
    carts.set('test_user', [])
    inventory.set('cheesecake', 0)

    try {
      addItemToCart('test_user', 'cheesecake')
    } catch (e) {
      const expectedError = new ApiError('cheesecake is unavailable')
      expectedError.code = 400

      expect(e).toEqual(expectedError)
    }

    expect(carts.get('test_user')).toEqual([])
    expect.assertions(2)
  })

  test('logging added items', () => {
    carts.set('test_user', [])
    inventory.set('cheesecake', 1)

    addItemToCart('test_user', 'cheesecake')
    expect(logger.log).toHaveBeenCalledWith("cheesecake added to test_user's cart")
  })
})

describe('compliesToItemLimit', () => {
  test('returns true for carts with no more than 3 items of a kind', () => {
    const cart = ['cheesecake', 'cheesecake', 'almond brownie', 'apple pie']

    expect(complianceToItemLimit(cart)).toBe(true)
  })

  test('returns false for carts with more than 3 items of a kind', () => {
    const cart = ['cheesecake', 'cheesecake', 'almond brownie', 'cheesecake', 'cheesecake']

    expect(complianceToItemLimit(cart)).toBe(false)
  })
})
