import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: { service: 'campus-clinic-frontend' },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function getCorrelationId(headers: Headers): string {
  return headers.get('x-correlation-id') || crypto.randomUUID();
}

export function getRequestLogger(correlationId: string) {
  return logger.child({ correlationId });
}
