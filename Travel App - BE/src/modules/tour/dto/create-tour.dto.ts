import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsArray, IsNumber, IsEnum, IsObject } from 'class-validator';
import { TourType, TourStatus } from '../../../entities/tour.entity';

export class CreateTourDto {
  @ApiProperty({ example: 'Ancient Cities of Sri Lanka' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Explore the ancient kingdoms and UNESCO World Heritage sites' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ enum: TourType, example: TourType.CULTURAL })
  @IsEnum(TourType)
  @IsNotEmpty()
  type: TourType;

  @ApiProperty({ example: 8 })
  @IsNumber()
  @IsNotEmpty()
  duration: number;

  @ApiProperty({ example: 12000.00 })
  @IsNumber()
  @IsNotEmpty()
  pricePerPerson: number;

  @ApiProperty({ example: 15 })
  @IsNumber()
  @IsNotEmpty()
  maxGroupSize: number;

  @ApiProperty({ example: ['English', 'Chinese', 'Tamil'] })
  @IsArray()
  @IsNotEmpty()
  languages: string[];

  @ApiProperty({ 
    example: [
      { time: '08:00', activity: 'Pick up from hotel' },
      { time: '10:00', activity: 'Visit Sigiriya Rock Fortress' }
    ]
  })
  @IsArray()
  @IsOptional()
  itinerary: object[];

  @ApiProperty({ example: ['Transportation', 'Guide', 'Entrance fees'] })
  @IsArray()
  @IsOptional()
  inclusions: string[];

  @ApiProperty({ example: ['Meals', 'Personal expenses'] })
  @IsArray()
  @IsOptional()
  exclusions: string[];

  @ApiProperty({ example: ['tour1.jpg', 'tour2.jpg'] })
  @IsArray()
  @IsOptional()
  images: string[];

  @ApiProperty({ example: 'Colombo' })
  @IsString()
  @IsNotEmpty()
  startLocation: string;

  @ApiProperty({ example: 'Kandy' })
  @IsString()
  @IsOptional()
  endLocation: string;

  @ApiProperty({ enum: TourStatus, example: TourStatus.ACTIVE })
  @IsEnum(TourStatus)
  @IsOptional()
  status: TourStatus;
}