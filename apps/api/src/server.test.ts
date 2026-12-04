import fetch from 'isomorphic-fetch'
import { afterAll, beforeEach, describe, expect, test } from 'vitest'
import { app } from './server'
import { carts } from './cartController'
import { inventory } from './inventoryController'

const apiRoot = 'http://localhost:3000'

const addItem = (username: string, item: string) => {
  return fetch(`${apiRoot}/carts/${username}/items/${item}`, { method: 'POST' })
}

const getItems = (username: string) => {
  return fetch(`${apiRoot}/carts/${username}/items`, { method: 'GET' })
}

const removeItem = (username: string, item: string) => {
  return fetch(`${apiRoot}/carts/${username}/items/${item}`, { method: 'DELETE' })
}

afterAll(() => app.close())
beforeEach(() => {
  carts.clear()
  inventory.clear()
})

describe('add items to a cart', () => {
  test('adding available items', async () => {
    inventory.set('cheesecake', 1)

    const response = await fetch(`${apiRoot}/carts/test_user/items/cheesecake`, { method: 'POST' })

    expect(response.status).toEqual(200)
    expect(await response.json()).toEqual(['cheesecake'])
    expect(inventory.get('cheesecake')).toEqual(0)
  })

  test('adding unavailable items', async () => {
    carts.set('test_user', [])
    inventory.set('cheesecake', 0)

    const response = await fetch(`${apiRoot}/carts/test_user/items/cheesecake`, { method: 'POST' })

    expect(response.status).toEqual(400)
    expect(await response.json()).toEqual({ message: 'cheesecake is unavailable' })
    expect(carts.get('test_user')).toEqual([])
  })
})

test('adding items to a cart', async () => {
  const initialItemResponse = await getItems('francisco')
  expect(initialItemResponse.status).toEqual(404)

  const addItemResponse = await addItem('francisco', 'cheesecake')
  expect(await addItemResponse.json()).toEqual(['cheesecake'])

  const finalItemResponse = await getItems('francisco')
  expect(await finalItemResponse.json()).toEqual(['cheesecake'])
})

test('removing items from a cart', async () => {
  const initialItemResponse = await getItems('francisco')
  expect(initialItemResponse.status).toEqual(404)

  const addItemResponse = await addItem('francisco', 'cheesecake')
  expect(await addItemResponse.json()).toEqual(['cheesecake'])

  const finalItemResponse = await removeItem('francisco', 'cheesecake')
  expect(await finalItemResponse.json()).toEqual([])
})
