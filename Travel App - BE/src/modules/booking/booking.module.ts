import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingService } from './booking.service';
import { BookingController } from './booking.controller';
import { Booking } from '../../entities/booking.entity';
import { Hotel } from '../../entities/hotel.entity';
import { Room } from '../../entities/room.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { Tour } from '../../entities/tour.entity';
import { User } from '../../entities/user.entity';
import { Permission } from '../../entities/permission.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, Hotel, Room, Vehicle, Tour, User, Permission])],
  providers: [BookingService],
  controllers: [BookingController],
  exports: [BookingService],
})
export class BookingModule {}