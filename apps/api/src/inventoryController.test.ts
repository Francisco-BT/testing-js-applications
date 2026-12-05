import { describe, expect, test } from 'vitest'
import { createInventory, findInventory, removeFromInventory } from './inventoryController'
import { ApiError } from './api-error'

describe('removeFromInventory', () => {
  test('remove an item from the inventory', async () => {
    await createInventory('cheesecake')

    await removeFromInventory('cheesecake')
    expect((await findInventory('cheesecake'))?.quantity).toEqual(0)
  })

  test('fails removing and invalid item', async () => {
    try {
      await removeFromInventory('cheesecake')
    } catch (e) {
      const expectedError = new ApiError('cheesecake is unavailable')
      expectedError.code = 400

      expect(e).toEqual(expectedError)
    }

    expect.assertions(1)
  })
})
