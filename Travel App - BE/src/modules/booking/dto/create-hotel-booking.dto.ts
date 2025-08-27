import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsNotEmpty, IsDateString, IsOptional, IsString, Min } from 'class-validator';

export class CreateHotelBookingDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  hotelId: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  roomId: number;

  @ApiProperty({ example: '2024-03-15' })
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({ example: '2024-03-18' })
  @IsDateString()
  @IsNotEmpty()
  endDate: string;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @Min(1)
  @IsNotEmpty()
  guests: number;

  @ApiProperty({ example: 'Late check-in requested' })
  @IsString()
  @IsOptional()
  specialRequests: string;
}