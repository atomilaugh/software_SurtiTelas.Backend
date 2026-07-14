import winston from 'winston';

const isDevelopment = process.env.NODE_ENV !== 'production';

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  isDevelopment
    ? winston.format.colorize()
    : winston.format.json()
);

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info'),
  format: winston.format.combine(
    winston.format((info) => {
      if (info.requestId) {
        info.message = `[${info.requestId}] ${info.message}`;
      }
      return info;
    })(),
    logFormat
  ),
  transports: [
    new winston.transports.Console({
      stderrLevels: ['error', 'warn', 'debug', 'info'],
    }),
  ],
});

export { logger };
