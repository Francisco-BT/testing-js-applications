import logger from './lib/logger'

const inventory = new Map()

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

export { inventory, addToInventory }
