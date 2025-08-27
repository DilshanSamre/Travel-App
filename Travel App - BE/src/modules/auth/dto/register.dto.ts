import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ type: String })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ type: String })
  @IsString()
  @MinLength(8)
  @IsNotEmpty()
  password: string;

  @ApiProperty({ type: String })
  @IsString()
  @IsOptional()
  firstName: string;

  @ApiProperty({ type: String })
  @IsString()
  @IsOptional()
  lastName: string;

  @ApiProperty({ type: String })
  @IsString()
  @IsOptional()
  phone: string;
}