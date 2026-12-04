import { expect, test, vi } from 'vitest'
import { addToInventory } from './inventoryController'
import logger from './lib/logger'

vi.mock('./lib/logger')

test('logging new items', () => {
  addToInventory('cheesecake', 2)

  expect(vi.mocked(logger.logInfo)).toHaveBeenCalledWith(
    { item: 'cheesecake', quantity: 2 },
    'item added to the inventory'
  )
})
