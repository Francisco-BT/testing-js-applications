import { beforeEach, describe, expect, test } from 'vitest'
import { removeFromInventory, inventory } from './inventoryController'
import { ApiError } from './api-error'

beforeEach(() => {
  inventory.clear()
})

describe('removeFromInventory', () => {
  test('remove an item from the inventory', () => {
    inventory.set('cheesecake', 1)

    removeFromInventory('cheesecake')
    expect(inventory.get('cheesecake')).toEqual(0)
  })

  test('fails removing and invalid item', () => {
    try {
      removeFromInventory('cheesecake')
    } catch (e) {
      const expectedError = new ApiError('cheesecake is unavailable')
      expectedError.code = 400

      expect(e).toEqual(expectedError)
    }

    expect.assertions(1)
  })
})
