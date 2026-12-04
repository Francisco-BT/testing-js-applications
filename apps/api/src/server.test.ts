import request from 'supertest'
import { afterAll, beforeEach, describe, expect, test } from 'vitest'
import { app } from './server'
import { carts } from './cartController'
import { inventory } from './inventoryController'
import { hashPassword, users } from './authenticationController'

const user = 'test_user'
const password = 'a_password'
const validAuth = Buffer.from(`${user}:${password}`).toString('base64')
const authHeader = `Basic ${validAuth}`
const createUser = () => {
  users.set(user, { email: 'test_user@example.com', passwordHash: hashPassword(password) })
}

const addItem = (username: string, item: string) => {
  return request(app)
    .post(`/carts/${username}/items`)
    .set('authorization', authHeader)
    .send({ item, quantity: 1 })
}

const getItems = (username: string) => {
  return request(app).get(`/carts/${username}/items`).set('authorization', authHeader)
}

const removeItem = (username: string, item: string) => {
  return request(app).delete(`/carts/${username}/items/${item}`).set('authorization', authHeader)
}

afterAll(() => app.close())
beforeEach(() => {
  carts.clear()
  inventory.clear()
})

beforeEach(createUser)

describe('add items to a cart', () => {
  test('adding available items', async () => {
    inventory.set('cheesecake', 3)

    const response = await request(app)
      .post(`/carts/test_user/items`)
      .set('authorization', authHeader)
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
      .set('authorization', authHeader)
      .send({ item: 'cheesecake', quantity: 1 })
      .expect(400)

    expect(response.body).toEqual({ message: 'cheesecake is unavailable' })
    expect(carts.get('test_user')).toEqual([])
  })
})

describe('create accounts', () => {
  test('creating a new account', async () => {
    users.clear()
    const response = await request(app)
      .put('/users/test_user')
      .send({ email: 'test_user@example.org', password: 'a_password' })
      .expect(200)
      .expect('Content-Type', /json/)

    expect(response.body).toEqual({ message: 'test_user created successfully' })
    expect(users.get('test_user')).toEqual({
      email: 'test_user@example.org',
      passwordHash: hashPassword('a_password')
    })
  })

  test('fails creating an existing user', async () => {
    users.set('test_user', {
      email: 'test_user@example.org',
      passwordHash: hashPassword('a_password')
    })

    const response = await request(app)
      .put('/users/test_user')
      .send({ email: 'test_user@example.org', password: 'a_password' })
      .expect(409)

    expect(response.body).toEqual({ message: 'test_user already exists' })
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
