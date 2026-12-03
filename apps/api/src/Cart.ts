import { prisma } from './lib/prisma'

export const createCart = (username: string) => {
  return prisma.carts.create({
    data: {
      username
    }
  })
}

export const addItem = (cartId: number, itemName: string) => {
  return prisma.cartsItems.create({
    data: {
      cartId,
      itemName
    }
  })
}
