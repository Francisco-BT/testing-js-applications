import { ApiError } from './api-error'
import logger from './lib/logger'

const inventory = new Map<string, number>()

const removeFromInventory = (item: string) => {
  if (!inventory.has(item) || !(inventory.get(item) ?? 0 > 0)) {
    const err = new ApiError(`${item} is unavailable`)
    err.code = 400

    throw err
  }

  inventory.set(item, (inventory.get(item) ?? 0) - 1)
}

const addToInventory = (item: string, quantity: number) => {
  if (typeof quantity !== 'number') {
    throw new Error('quantity must be a number')
  }

  const currentQuantity = inventory.get(item) || 0
  const newQuantity = currentQuantity + quantity
  inventory.set(item, newQuantity)
  logger.logInfo({ item, quantity }, 'item added to the inventory')

  return newQuantity
}

export { inventory, addToInventory, removeFromInventory }
