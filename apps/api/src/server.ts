import express, { Router } from 'express'

const app = express()
const router = Router()

const carts = new Map<string, string[]>()
const inventory = new Map<string, number>()

const resetState = () => {
  return carts.clear()
}

router.get('/carts/:username/items', (req, res) => {
  const cart = carts.get(req.params.username)

  if (!cart) {
    return res.status(404).send()
  }

  return res.json(cart)
})

router.post('/carts/:username/items/:item', (req, res) => {
  const { username, item } = req.params
  const isAvailable = (inventory.get(item) ?? 0) > 0

  if (!isAvailable) {
    return res.status(400).json({ message: `${item} is unavailable` })
  }

  const newItems = (carts.get(username) || []).concat(item)
  carts.set(username, newItems)
  inventory.set(item, (inventory.get(item) ?? 0) - 1)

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

export { listeningApp as app, inventory, resetState, carts }
