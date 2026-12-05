import request from 'supertest'
import { afterAll, beforeEach, describe, expect, test } from 'vitest'
import { app } from './server'
import { hashPassword, users } from './authenticationController'
import { prisma } from './lib/prisma'
import { createInventory } from './inventoryController'
import type { User } from './generated/prisma/client'

const user = 'test_user'
const password = 'a_password'
const validAuth = Buffer.from(`${user}:${password}`).toString('base64')
const authHeader = `Basic ${validAuth}`
let testUser: User
const createUser = async () => {
  testUser = await prisma.user.create({
    data: {
      email: 'test_user@example.com',
      passwordHash: hashPassword(password),
      username: 'test_user'
    }
  })
}

const addItem = (userId: number, item: string) => {
  return request(app)
    .post(`/carts/${userId}/items`)
    .set('authorization', authHeader)
    .send({ item, quantity: 1 })
}

const getItems = (userId: number) => {
  return request(app).get(`/carts/${userId}/items`).set('authorization', authHeader)
}

const removeItem = (userId: number, item: string) => {
  return request(app).delete(`/carts/${userId}/items/${item}`).set('authorization', authHeader)
}

afterAll(() => app.close())

beforeEach(createUser)

describe('add items to a cart', () => {
  test('adding available items', async () => {
    await createInventory('cheesecake', 3)
    const response = await request(app)
      .post(`/carts/${testUser.id}/items`)
      .set('authorization', authHeader)
      .send({ item: 'cheesecake', quantity: 3 })
      .expect(200)
      .expect('Content-Type', /json/)

    const newItems = ['cheesecake', 'cheesecake', 'cheesecake']
    expect(response.body).toEqual(newItems)
  })

  test('adding unavailable items', async () => {
    const response = await request(app)
      .post(`/carts/${testUser.id}/items`)
      .set('authorization', authHeader)
      .send({ item: 'cheesecake', quantity: 1 })
      .expect(400)

    expect(response.body).toEqual({ message: 'cheesecake is unavailable' })
  })
})

describe('create accounts', () => {
  test('creating a new account', async () => {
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
    const response = await request(app)
      .put('/users/test_user')
      .send({ email: 'test_user@example.org', password: 'a_password' })
      .expect(409)

    expect(response.body).toEqual({ message: 'test_user already exists' })
  })
})

test('adding items to a cart', async () => {
  await createInventory('cheesecake', 1)
  await getItems(testUser.id)

  const addItemResponse = await addItem(testUser.id, 'cheesecake')
  expect(addItemResponse.body).toEqual(['cheesecake'])
})

test('removing items from a cart', async () => {
  await createInventory('cheesecake', 1)

  const addItemResponse = await addItem(testUser.id, 'cheesecake').expect(200)
  expect(addItemResponse.body).toEqual(['cheesecake'])

  const finalItemResponse = await removeItem(testUser.id, 'cheesecake')
  expect(finalItemResponse.body).toEqual([])
})
