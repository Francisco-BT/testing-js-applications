import express, { Router } from 'express'

import { addItemToCart, findCart } from './cartController'
import { isApiError } from './api-error'
import { authenticationMiddleware, hashPassword, users } from './authenticationController'
import { addToInventory, removeFromInventory } from './inventoryController'

const app = express()
const router = Router()

app.use(express.json())

app.use(async (req, res, next) => {
  if (req.url.startsWith('/carts')) {
    return await authenticationMiddleware(req, res, next)
  }
  next()
})

type PutUserBody = { email: string; password: string }
router.put('/users/:username', (req, res) => {
  const { username } = req.params
  const { email, password }: PutUserBody = req.body

  const userAlreadyExist = users.has(username)
  if (userAlreadyExist) {
    return res.status(409).json({ message: `${username} already exists` })
  }

  users.set(username, { email, passwordHash: hashPassword(password) })

  res.json({ message: `${username} created successfully` })
})

router.get('/carts/:username/items', async (req, res) => {
  const { username } = req.params
  const cart = await findCart(Number(username))

  if (!cart) {
    return res.status(404).send()
  }

  return res.json(cart)
})

type PostItemBody = { item: string; quantity: number }
router.post('/carts/:username/items', async (req, res) => {
  const { username } = req.params
  const { item, quantity }: PostItemBody = req.body

  let newItems: string[] = []
  for (let i = 0; i < quantity; i++) {
    try {
      newItems = (await addItemToCart(Number(username), item)).map((i) => i.itemName)
    } catch (e) {
      if (isApiError(e)) {
        return res.status(e.code).json({ message: e.message })
      }

      return res.status(500).send()
    }
  }

  res.json(newItems)
})

router.delete('/carts/:username/items/:item', async (req, res) => {
  const { username, item } = req.params
  const userCart = await findCart(Number(username))
  const hasItem = userCart?.find((i) => i.itemName === item)

  if (!hasItem) {
    return res.status(400).json({ message: `${item} is not available` })
  }
  await addToInventory(hasItem.itemName, 1)

  res.json(userCart.filter((i) => i.id !== hasItem.id))
})

app.use(router)
const listeningApp = app.listen(3000)

export { listeningApp as app }
