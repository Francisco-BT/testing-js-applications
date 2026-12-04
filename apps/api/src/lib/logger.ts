import pino from 'pino'

const pinoInstance = pino()

// pino methods need the logger as `this` — don't pass unbound refs
export default {
  log: pinoInstance.info.bind(pinoInstance),
  error: pinoInstance.error.bind(pinoInstance)
}
