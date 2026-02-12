import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map, Observable } from 'rxjs';

@Injectable()
export class PaginationInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    return next.handle().pipe(map((value) => value?.data && value?.meta ? value : ({ data: value, meta: { page: Number(req.query.page||1), pageSize: Number(req.query.pageSize||20), total: Array.isArray(value)?value.length:1 } })));
  }
}
