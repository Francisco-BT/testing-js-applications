import { ApiError } from './api-error'
import { prisma } from './lib/prisma'
import logger from './lib/logger'

const createInventory = (itemName: string, quantity = 1) => {
  return prisma.inventory.create({ data: { itemName, quantity } })
}

const findInventory = (itemName: string) => {
  return prisma.inventory.findUnique({ where: { itemName } })
}

const findInventoryOrThrow = (itemName: string) => {
  return prisma.inventory.findUniqueOrThrow({ where: { itemName } })
}

const removeFromInventory = async (item: string) => {
  const inventory = await findInventory(item)

  if (!inventory || !(inventory.quantity > 0)) {
    const err = new ApiError(`${item} is unavailable`)
    err.code = 400

    throw err
  }

  await prisma.inventory.update({
    data: { quantity: { decrement: 1 } },
    where: { id: inventory.id }
  })
}

const addToInventory = async (item: string, quantity: number) => {
  if (typeof quantity !== 'number') {
    throw new Error('quantity must be a number')
  }

  const inventory = await findInventoryOrThrow(item)

  await prisma.inventory.update({
    data: { quantity: { increment: quantity } },
    where: { id: inventory.id }
  })
  logger.log({ item, quantity }, 'item added to the inventory')

  return inventory.quantity + quantity
}

export { addToInventory, removeFromInventory, findInventory, createInventory }
