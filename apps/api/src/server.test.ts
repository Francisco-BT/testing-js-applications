import fetch from 'isomorphic-fetch'
import { afterAll, beforeEach, expect, test } from 'vitest'
import app, { resetState } from './server'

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
  resetState()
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
