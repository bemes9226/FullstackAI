import { ZodError } from 'zod'
import { ApiError } from '../utils/ApiError.js'

export function validate(schema) {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse({ body: req.body, params: req.params, query: req.query })
      req.validated = parsed
      next()
    } catch (err) {
      if (err instanceof ZodError) {
        next(
          new ApiError(400, 'Validation error', {
            issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
          }),
        )
        return
      }
      next(err)
    }
  }
}

