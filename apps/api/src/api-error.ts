export class ApiError extends Error {
  code: number

  constructor(msg?: string, code = 400) {
    super(msg)
    this.code = code
  }
}

export function isApiError(e: unknown): e is ApiError {
  console.log('>>> Is isApiError: ', { isObject: typeof e === 'object', error: e instanceof Error })
  return typeof e === 'object' && e instanceof Error && 'code' in e && 'message' in e
}
