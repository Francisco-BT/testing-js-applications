import { vi } from 'vitest'

const logger = {
  logInfo: vi.fn(),
  logError: vi.fn()
}

export default logger
