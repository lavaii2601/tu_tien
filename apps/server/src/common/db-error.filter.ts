import { ArgumentsHost, Catch, HttpException, Logger } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { Response } from 'express';

/** Network / server-state codes meaning "the database is unreachable right now" (not a bug in a query). */
const UNAVAILABLE = new Set([
  'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENOTFOUND', 'EAI_AGAIN',
  '57P01', '57P02', '57P03', // admin_shutdown, crash_shutdown, cannot_connect_now
  '08000', '08001', '08003', '08004', '08006', // connection exceptions
]);

function isDbUnavailable(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const code = (err as { code?: string }).code;
  return (code !== undefined && UNAVAILABLE.has(code))
    || /timeout exceeded when trying to connect|Connection terminated/i.test(err.message);
}

/**
 * Turns "database down" errors into 503 with a readable message instead of a bare 500
 * "Internal server error". Everything else goes to Nest's default handling (logged with stack).
 */
@Catch()
export class DbErrorFilter extends BaseExceptionFilter {
  private readonly log = new Logger('Database');

  override catch(exception: unknown, host: ArgumentsHost): void {
    if (!(exception instanceof HttpException) && isDbUnavailable(exception) && host.getType() === 'http') {
      this.log.error(`database unavailable: ${(exception as Error).message}`);
      host.switchToHttp().getResponse<Response>().status(503).json({
        statusCode: 503,
        message: 'Máy chủ dữ liệu tạm thời không phản hồi. Hãy thử lại sau ít phút.',
      });
      return;
    }
    super.catch(exception, host);
  }
}
