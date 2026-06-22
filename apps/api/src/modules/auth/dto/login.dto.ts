import { IsEmail, IsNotEmpty, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class LoginDto {
  @ApiProperty({ example: "user@example.com", description: "Email address of the user" })
  @IsEmail({}, { message: "Please provide a valid email address" })
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: "securepassword123", description: "Password" })
  @IsString()
  @IsNotEmpty()
  password: string;
}
