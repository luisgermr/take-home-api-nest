import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { InvalidTaskError, TaskNotFoundError } from '../modules/tasks/domain/task.js';

/** RFC 9457 Problem Details body. */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance: string;
  requestId?: string;
  errors?: string[];
}

/**
 * Single error boundary: every error leaves the API as application/problem+json.
 * Domain errors are mapped here, so the domain never imports HTTP concerns.
 */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(error: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request & { id?: string }>();
    const { status, detail, errors } = this.describe(error);

    if (status >= 500) this.logger.error(error);

    const body: ProblemDetails = {
      type: 'about:blank',
      title: statusTitle(status),
      status,
      detail,
      instance: req.originalUrl,
      requestId: req.id,
      errors,
    };
    ctx
      .getResponse<Response>()
      .status(status)
      .type('application/problem+json')
      .send(JSON.stringify(body));
  }

  private describe(error: unknown): { status: number; detail?: string; errors?: string[] } {
    if (error instanceof TaskNotFoundError) {
      return { status: HttpStatus.NOT_FOUND, detail: error.message };
    }
    if (error instanceof InvalidTaskError) {
      return { status: HttpStatus.UNPROCESSABLE_ENTITY, detail: error.message };
    }
    if (error instanceof HttpException) {
      const res = error.getResponse();
      const message = typeof res === 'object' ? (res as { message?: unknown }).message : res;
      // ValidationPipe reports one message per invalid field.
      return Array.isArray(message)
        ? { status: error.getStatus(), detail: 'Invalid request', errors: message.map(String) }
        : {
            status: error.getStatus(),
            detail: typeof message === 'string' ? message : error.message,
          };
    }
    // Unknown errors: never leak internals to the client.
    return { status: HttpStatus.INTERNAL_SERVER_ERROR, detail: 'Unexpected error' };
  }
}

function statusTitle(status: number): string {
  const name = HttpStatus[status] as string | undefined;
  return name
    ? name
        .toLowerCase()
        .split('_')
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(' ')
    : 'Error';
}
