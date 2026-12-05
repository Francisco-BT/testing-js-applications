import type { RequestHandler } from 'express'
import crypto from 'node:crypto'
import { prisma } from './lib/prisma'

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

const credentialsAreValid = async (username: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { username } })
  console.log('>>> db user is: ', user)

  if (!user) {
    return false
  }

  return hashPassword(password) === user.passwordHash
}

const authenticationMiddleware: RequestHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    const credentials = Buffer.from(
      authHeader?.slice('basic'.length + 1) ?? '',
      'base64'
    ).toString()

    const [username, password] = credentials.split(':')

    if (!(await credentialsAreValid(username ?? '', password ?? ''))) {
      throw new Error('invalid credentials')
    }
  } catch {
    return res.status(401).json({ message: 'please provide valid credentials' })
  }

  next()
}

export { users, hashPassword, credentialsAreValid, authenticationMiddleware }
