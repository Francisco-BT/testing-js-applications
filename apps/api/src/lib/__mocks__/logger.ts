import { vi } from 'vitest'

const logger = {
  log: vi.fn(),
  error: vi.fn()
}

export default logger
