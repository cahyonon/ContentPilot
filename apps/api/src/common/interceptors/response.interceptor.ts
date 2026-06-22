import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

export interface ResponseStructure<T> {
  success: boolean;
  statusCode: number;
  requestId: string;
  data: T;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ResponseStructure<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ResponseStructure<T>> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse();
    const requestId = request.headers["x-request-id"] || "";

    return next.handle().pipe(
      map((data) => ({
        success: true,
        statusCode: response.statusCode,
        requestId,
        data
      }))
    );
  }
}
