import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse() as any;
      return res.status(status).send({
        errorCode: body.errorCode || `HTTP_${status}`,
        message: body.message || exception.message,
        details: body.details || null,
      });
    }
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).send({
      errorCode: 'INTERNAL_ERROR',
      message: 'Internal server error',
      details: null,
    });
  }
}
