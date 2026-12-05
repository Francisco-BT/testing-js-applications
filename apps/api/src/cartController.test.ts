import { addItemToCart, complianceToItemLimit, findCart } from './cartController'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { ApiError } from './api-error'
import logger from './lib/logger'
import { prisma } from './lib/prisma'
import { hashPassword } from './authenticationController'
import type { User } from './generated/prisma/client'
import { createInventory } from './inventoryController'

vi.mock('./lib/logger')

const createUser = (username: string) => {
  return prisma.user.create({
    data: { username, email: 'test_user@example.org', passwordHash: hashPassword('a_password') }
  })
}

let testUser: User

beforeEach(async () => {
  testUser = await createUser('test_user')
})

describe('addItemToCart', () => {
  test('adding unavailable items to cart', async () => {
    try {
      await addItemToCart(testUser.id, 'cheesecake')
    } catch (e) {
      const expectedError = new ApiError('cheesecake is unavailable')
      expectedError.code = 400

      expect(e).toEqual(expectedError)
    }

    const userCart = await findCart(testUser.id)

    expect(userCart).toEqual([])
    expect.assertions(2)
  })

  test('logging added items', async () => {
    await createInventory('cheesecake')
    await addItemToCart(testUser.id, 'cheesecake')

    expect(logger.log).toHaveBeenCalledWith(`cheesecake added to ${testUser.id}'s cart`)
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
