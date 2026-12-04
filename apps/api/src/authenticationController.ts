import type { RequestHandler } from 'express'
import crypto from 'node:crypto'
import { ApiError } from './api-error'

const users = new Map<
  string,
  {
    email: string
    passwordHash: string
  }
>()

const hashPassword = (password: string) => {
  const hash = crypto.createHash('sha256')
  hash.update(password)

  return hash.digest('hex')
}

const credentialsAreValid = (username: string, password: string) => {
  const userExists = users.has(username)

  if (!userExists) {
    return false
  }

  const currentPasswordHash = users.get(username)?.passwordHash

  return hashPassword(password) === currentPasswordHash
}

const authenticationMiddleware: RequestHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    const credentials = Buffer.from(
      authHeader?.slice('basic'.length + 1) ?? '',
      'base64'
    ).toString()

    const [username, password] = credentials.split(':')

    if (!credentialsAreValid(username ?? '', password ?? '')) {
      throw new Error('invalid credentials')
    }
  } catch {
    return res.status(401).json({ message: 'please provide valid credentials' })
  }

  next()
}

export { users, hashPassword, credentialsAreValid, authenticationMiddleware }
