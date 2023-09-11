const boom = require('@hapi/boom')

let errorMiddleware = fn => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => {
    if (!err.isBoom) {
      return next(boom.badImplementation(err))
    } else return next(err)
  })
}

module.exports = errorMiddleware
