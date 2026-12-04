import express, { Router } from 'express'

const app = express()
const router = Router()

const carts = new Map<string, string[]>()
export const resetState = () => {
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

  const newItems = (carts.get(username) || []).concat(item)
  carts.set(username, newItems)

  res.json(newItems)
})

router.delete('/carts/:username/items/:item', (req, res) => {
  const { username, item } = req.params

  const remainingItems = (carts.get(username) || []).filter((i) => i !== item)
  carts.set(username, remainingItems)

  res.json(remainingItems)
})

app.use(router)

export default app.listen(3000)
