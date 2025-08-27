import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HotelService } from './hotel.service';
import { HotelController } from './hotel.controller';
import { Hotel } from '../../entities/hotel.entity';
import { Room } from '../../entities/room.entity';
import { User } from '../../entities/user.entity';
import { Permission } from '../../entities/permission.entity';
import { Booking } from '../../entities/booking.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Hotel, Room, User, Permission, Booking])],
  providers: [HotelService],
  controllers: [HotelController],
  exports: [HotelService],
})
export class HotelModule {}