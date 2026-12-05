import crypto from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import {
  authenticationMiddleware,
  credentialsAreValid,
  hashPassword,
  users
} from './authenticationController'
import { expect, describe, test, vi, beforeEach } from 'vitest'
import { prisma } from './lib/prisma'

describe('hashPassword', () => {
  test('hashing passwords', () => {
    const plainPassword = 'password_example'
    const hash = crypto.createHash('sha256')
    hash.update(plainPassword)
    const expectedHash = hash.digest('hex')

    const actualHash = hashPassword(plainPassword)
    expect(actualHash).toBe(expectedHash)
  })
})

describe('credentialsAreValid', () => {
  test('validating credentials', async () => {
    await prisma.user.create({
      data: {
        username: 'test_user',
        email: 'test_user@example.com',
        passwordHash: hashPassword('a_password')
      }
    })

    const hasValidCredentials = await credentialsAreValid('test_user', 'a_password')
    expect(hasValidCredentials).toBe(true)
  })
})

describe('authenticationMiddleware', () => {
  test('returning an error if the credentials are not valid', async () => {
    const fakeAuth = Buffer.from('invalid:credentials').toString('base64')
    const req = {
      headers: { authorization: `Basic ${fakeAuth}` }
    } as Request
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn()
    } as unknown as Response
    const next = vi.fn() as NextFunction

    await authenticationMiddleware(req, res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ message: 'please provide valid credentials' })
  })

  test('call next function when credentials are valid', async () => {
    await prisma.user.create({
      data: {
        username: 'test_user',
        email: 'test_user@example.com',
        passwordHash: hashPassword('a_password')
      }
    })
    const validAuth = Buffer.from('test_user:a_password').toString('base64')

    const req = {
      headers: { authorization: `Basic ${validAuth}` }
    } as Request
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn()
    } as unknown as Response
    const next = vi.fn() as NextFunction

    await authenticationMiddleware(req, res, next)
    expect(next).toHaveBeenCalledOnce()
  })
})
