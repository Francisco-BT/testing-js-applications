import { removeFromInventory } from './inventoryController'
import logger from './lib/logger'

const carts = new Map<string, string[]>()

const addItemToCart = (username: string, item: string) => {
  removeFromInventory(item)

  const newItems = (carts.get(username) || []).concat(item)
  carts.set(username, newItems)
  logger.log(`${item} added to ${username}'s cart`)

  return newItems
}

export { carts, addItemToCart }
