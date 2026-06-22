import { BadRequestException, Injectable, ValidationPipe } from "@nestjs/common";
import { ValidationError } from "class-validator";

@Injectable()
export class CustomValidationPipe extends ValidationPipe {
  constructor() {
    super({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (errors: ValidationError[]) => {
        const errorMessages = errors.map((error) => {
          return {
            field: error.property,
            errors: Object.values(error.constraints || {})
          };
        });
        return new BadRequestException(errorMessages);
      }
    });
  }
}
