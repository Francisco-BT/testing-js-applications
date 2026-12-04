import express, { Router } from 'express'

import { carts, addItemToCart } from './cartController'
import { inventory } from './inventoryController'
import { isApiError } from './api-error'
import { authenticationMiddleware, hashPassword, users } from './authenticationController'

const app = express()
const router = Router()

app.use(express.json())

app.use(async (req, res, next) => {
  console.log('>>> req is: ', req.url)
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

router.get('/carts/:username/items', (req, res) => {
  const cart = carts.get(req.params.username)

  if (!cart) {
    return res.status(404).send()
  }

  return res.json(cart)
})

type PostItemBody = { item: string; quantity: number }
router.post('/carts/:username/items', (req, res) => {
  const { username } = req.params
  const { item, quantity }: PostItemBody = req.body

  let newItems: string[] = []
  for (let i = 0; i < quantity; i++) {
    try {
      newItems = addItemToCart(username, item)
    } catch (e) {
      if (isApiError(e)) {
        return res.status(e.code).json({ message: e.message })
      }

      return res.status(500).send()
    }
  }

  res.json(newItems)
})

router.delete('/carts/:username/items/:item', (req, res) => {
  const { username, item } = req.params

  if (!carts.has(username) || !carts.get(username)?.includes(item)) {
    return res.status(400).json({ message: `${item} is not available` })
  }

  const remainingItems = (carts.get(username) || []).filter((i) => i !== item)
  inventory.set(item, (inventory.get(item) ?? 0) + 1)
  carts.set(username, remainingItems)

  res.json(remainingItems)
})

app.use(router)
const listeningApp = app.listen(3000)

export { listeningApp as app }
