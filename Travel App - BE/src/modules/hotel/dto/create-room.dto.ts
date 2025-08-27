import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsArray, IsNumber, IsEnum, IsBoolean } from 'class-validator';
import { RoomType, RoomStatus } from '../../../entities/room.entity';

export class CreateRoomDto {
  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  roomNumber: string;

  @ApiProperty({ enum: RoomType, example: RoomType.DOUBLE })
  @IsEnum(RoomType)
  @IsNotEmpty()
  type: RoomType;

  @ApiProperty({ type: String })
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty({ type: Number, example: 15000.00 })
  @IsNumber()
  @IsNotEmpty()
  pricePerNight: number;

  @ApiProperty({ type: Number, example: 2 })
  @IsNumber()
  @IsOptional()
  maxOccupancy: number;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsOptional()
  amenities: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsOptional()
  images: string[];

  @ApiProperty({ enum: RoomStatus, example: RoomStatus.AVAILABLE })
  @IsEnum(RoomStatus)
  @IsOptional()
  status: RoomStatus;

  @ApiProperty({ example: true })
  @IsBoolean()
  @IsOptional()
  isAvailable: boolean;
}