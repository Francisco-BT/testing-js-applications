import pino from 'pino'

const pinoInstance = pino()

// pino methods need the logger as `this` — don't pass unbound refs
const logger = {
  logInfo: pinoInstance.info.bind(pinoInstance),
  logError: pinoInstance.error.bind(pinoInstance)
}

export default logger
