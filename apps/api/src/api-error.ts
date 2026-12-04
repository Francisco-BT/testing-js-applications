export class ApiError extends Error {
  code: number = 400

  constructor(msg?: string) {
    super(msg)
  }
}

export function isApiError(e: unknown): e is ApiError {
  console.log('>>> Is isApiError: ', { isObject: typeof e === 'object', error: e instanceof Error })
  return typeof e === 'object' && e instanceof Error && 'code' in e && 'message' in e
}
