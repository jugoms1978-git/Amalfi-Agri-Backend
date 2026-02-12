import { IsEmail, IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

export class RegisterDto {
  @IsString() @IsNotEmpty() tenantName!: string;
  @IsString() @IsNotEmpty() name!: string;
  @IsEmail() email!: string;
  @IsString() @MinLength(6) password!: string;
}
export class LoginDto { @IsEmail() email!: string; @IsString() password!: string; @IsString() tenantId!: string; }
export class RefreshDto { @IsString() refreshToken!: string; }
export class CreateUserDto { @IsEmail() email!: string; @IsString() @MinLength(6) password!: string; @IsString() name!: string; @IsEnum(Role) role!: Role; }
