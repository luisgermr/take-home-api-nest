import { type ArgumentsHost, Catch, type ExceptionFilter, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import { InvalidTaskError, TaskNotFoundError } from '../modules/tasks/domain/task.js';

/** Maps domain errors to HTTP, so the domain never imports HTTP concerns. */
@Catch(TaskNotFoundError, InvalidTaskError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(error: Error, host: ArgumentsHost): void {
    const status =
      error instanceof TaskNotFoundError ? HttpStatus.NOT_FOUND : HttpStatus.UNPROCESSABLE_ENTITY;
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(status)
      .json({ statusCode: status, message: error.message });
  }
}
