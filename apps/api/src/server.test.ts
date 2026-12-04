import request from 'supertest'
import { afterAll, beforeEach, describe, expect, test } from 'vitest'
import { app } from './server'
import { carts } from './cartController'
import { inventory } from './inventoryController'

const addItem = (username: string, item: string) => {
  return request(app).post(`/carts/${username}/items`).send({ item, quantity: 1 })
}

const getItems = (username: string) => {
  return request(app).get(`/carts/${username}/items`)
}

const removeItem = (username: string, item: string) => {
  return request(app).delete(`/carts/${username}/items/${item}`)
}

afterAll(() => app.close())
beforeEach(() => {
  carts.clear()
  inventory.clear()
})

describe('add items to a cart', () => {
  test('adding available items', async () => {
    inventory.set('cheesecake', 3)

    const response = await request(app)
      .post(`/carts/test_user/items`)
      .send({ item: 'cheesecake', quantity: 3 })
      .expect(200)
      .expect('Content-Type', /json/)

    const newItems = ['cheesecake', 'cheesecake', 'cheesecake']
    expect(response.body).toEqual(newItems)
    expect(inventory.get('cheesecake')).toEqual(0)
    expect(carts.get('test_user')).toEqual(newItems)
  })

  test('adding unavailable items', async () => {
    carts.set('test_user', [])
    inventory.set('cheesecake', 0)

    const response = await request(app)
      .post(`/carts/test_user/items`)
      .send({ item: 'cheesecake', quantity: 1 })
      .expect(400)

    expect(response.body).toEqual({ message: 'cheesecake is unavailable' })
    expect(carts.get('test_user')).toEqual([])
  })
})

test('adding items to a cart', async () => {
  inventory.set('cheesecake', 1)
  await getItems('francisco').expect(404)

  const addItemResponse = await addItem('francisco', 'cheesecake')
  expect(addItemResponse.body).toEqual(['cheesecake'])

  const finalItemResponse = await getItems('francisco')
  expect(finalItemResponse.body).toEqual(['cheesecake'])
})

test('removing items from a cart', async () => {
  inventory.set('cheesecake', 1)
  await getItems('francisco').expect(404)

  const addItemResponse = await addItem('francisco', 'cheesecake').expect(200)
  expect(addItemResponse.body).toEqual(['cheesecake'])

  const finalItemResponse = await removeItem('francisco', 'cheesecake')
  expect(finalItemResponse.body).toEqual([])
})
