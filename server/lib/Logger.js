var winston = require('winston')

const logger = winston.createLogger({
  format: winston.format.combine(
    winston.format.colorize({ all: true }),
    winston.format.timestamp(),
    winston.format.splat(),
    winston.format.printf(msg => {
      return `${msg.timestamp} - ${msg.service} ${msg.level}: ${msg.message}`
    })
  ),
  defaultMeta: { service: 'main' },
  transports: [
    new winston.transports.Console()
  ],
  exitOnError: false
})

module.exports = logger
