import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEmail, IsOptional, IsArray, IsNumber, IsEnum, IsUrl } from 'class-validator';
import { HotelStatus } from '../../../entities/hotel.entity';

export class CreateHotelDto {
  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiProperty({ type: Number })
  @IsNumber()
  latitude: number;

  @ApiProperty({ type: Number })
  @IsNumber()
  longitude: number;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsOptional()
  amenities: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsOptional()
  images: string[];

  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ type: String })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ type: String })
  @IsUrl()
  @IsOptional()
  website: string;

  @ApiProperty({ type: String, example: '15:00:00' })
  @IsString()
  @IsOptional()
  checkInTime: string;

  @ApiProperty({ type: String, example: '12:00:00' })
  @IsString()
  @IsOptional()
  checkOutTime: string;

  @ApiProperty({ enum: HotelStatus, example: HotelStatus.PENDING })
  @IsEnum(HotelStatus)
  @IsOptional()
  status: HotelStatus;
}