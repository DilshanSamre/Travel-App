import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TourService } from './tour.service';
import { TourController } from './tour.controller';
import { Tour } from '../../entities/tour.entity';
import { User } from '../../entities/user.entity';
import { Permission } from '../../entities/permission.entity';
import { Booking } from '../../entities/booking.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Tour, User, Permission, Booking])],
  providers: [TourService],
  controllers: [TourController],
  exports: [TourService],
})
export class TourModule {}