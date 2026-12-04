import express, { Router } from 'express'

import { carts, addItemToCart } from './cartController'
import { inventory } from './inventoryController'
import { isApiError } from './api-error'

const app = express()
const router = Router()

router.get('/carts/:username/items', (req, res) => {
  const cart = carts.get(req.params.username)

  if (!cart) {
    return res.status(404).send()
  }

  return res.json(cart)
})

router.post('/carts/:username/items/:item', (req, res) => {
  try {
    const { username, item } = req.params

    const newItems = addItemToCart(username, item)
    res.json(newItems)
  } catch (e: unknown) {
    if (isApiError(e)) {
      return res.status(e.code).json({ message: e.message })
    }

    return res.status(500).send()
  }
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
