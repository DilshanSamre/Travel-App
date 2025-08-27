import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsNotEmpty, IsDateString, IsOptional, IsString, Min } from 'class-validator';

export class CreateTourBookingDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  tourId: number;

  @ApiProperty({ example: '2024-03-15T09:00:00Z' })
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({ example: 4 })
  @IsNumber()
  @Min(1)
  @IsNotEmpty()
  guests: number;

  @ApiProperty({ example: 'Vegetarian meals preferred' })
  @IsString()
  @IsOptional()
  specialRequests: string;
}