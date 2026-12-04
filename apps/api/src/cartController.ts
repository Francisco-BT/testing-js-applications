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

const complianceToItemLimit = (cart: string[]) => {
  const unitsPerPrice = cart.reduce(
    (itemMap, itemName) => {
      const quantity = (itemMap[itemName] || 0) + 1

      return { ...itemMap, [itemName]: quantity }
    },
    {} as Record<string, number>
  )

  return Object.values(unitsPerPrice).every((quantity) => quantity < 3)
}

export { carts, addItemToCart, complianceToItemLimit }
