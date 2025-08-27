import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsArray, IsNumber, IsEnum } from 'class-validator';
import { VehicleType, VehicleStatus } from '../../../entities/vehicle.entity';

export class CreateVehicleDto {
  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  make: string;

  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty() 
  model: string;

  @ApiProperty({ type: Number })
  @IsNumber()
  @IsNotEmpty()
  year: number;

  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  licensePlate: string;

  @ApiProperty({ enum: VehicleType, example: VehicleType.VAN })
  @IsEnum(VehicleType)
  @IsNotEmpty()
  type: VehicleType;

  @ApiProperty({ type: Number })
  @IsNumber()
  @IsNotEmpty()
  capacity: number;

  @ApiProperty({ type: Number })
  @IsNumber()
  @IsNotEmpty()
  pricePerDay: number;

  @ApiProperty({ type: Number })
  @IsNumber()
  @IsOptional()
  pricePerKm: number;

  @ApiProperty({ type: String, example: 'Comfortable van for group travel' })
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty({ example: ['English', 'Chinese', 'Tamil'] })
  @IsArray()
  @IsNotEmpty()
  Language_preference: string[];

  @ApiProperty({ type: String})
  @IsString()
  @IsOptional()
  Location: string;

  @ApiProperty({ type: [String], example: ['AC', 'GPS', 'Music System'] })
  @IsArray()
  @IsOptional()
  features: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsOptional()
  images: string[];

  @ApiProperty({ enum: VehicleStatus, example: VehicleStatus.AVAILABLE })
  @IsEnum(VehicleStatus)
  @IsOptional()
  status: VehicleStatus;
}