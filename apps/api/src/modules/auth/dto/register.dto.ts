import { IsEmail, IsNotEmpty, IsString, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class RegisterDto {
  @ApiProperty({ example: "user@example.com", description: "Email address of the user" })
  @IsEmail({}, { message: "Please provide a valid email address" })
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: "securepassword123", description: "Password, minimum 8 characters" })
  @IsString()
  @MinLength(8, { message: "Password must be at least 8 characters long" })
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: "John Doe", description: "Full name of the user" })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: "Indonesia", description: "User's country" })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiProperty({ example: "Asia/Jakarta", description: "User's timezone" })
  @IsString()
  @IsNotEmpty()
  timezone: string;

  @ApiProperty({ example: "id", description: "User's preferred language" })
  @IsString()
  @IsNotEmpty()
  preferredLanguage: string;
}
