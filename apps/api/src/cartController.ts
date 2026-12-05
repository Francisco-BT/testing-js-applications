import { addToInventory, removeFromInventory } from './inventoryController'
import logger from './lib/logger'
import { prisma } from './lib/prisma'

const findCart = async (userId: number) => {
  return prisma.cartItem.findMany({ where: { userId } })
}

const addItemToCart = async (userId: number, item: string) => {
  await removeFromInventory(item)

  await prisma.cartItem.create({ data: { userId, itemName: item, quantity: 1 } })

  logger.log(`${item} added to ${userId}'s cart`)

  return findCart(userId)
}

const removeItemFromCart = async (item: string, itemId: number) => {
  await prisma.cartItem.delete({ where: { id: itemId } })

  await addToInventory(item, 1)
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

export { addItemToCart, complianceToItemLimit, findCart, removeItemFromCart }
