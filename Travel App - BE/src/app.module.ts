import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from './modules/config/config.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { RoleModule } from './modules/role/role.module';
import { HotelModule } from './modules/hotel/hotel.module';
import { VehicleModule } from './modules/vehicle/vehicle.module';
import { TourModule } from './modules/tour/tour.module';
import { BookingModule } from './modules/booking/booking.module';
import { DatabaseSeederService } from './database/seeder.service';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
import { Permission } from './entities/permission.entity';
import { Hotel } from './entities/hotel.entity';
import { Room } from './entities/room.entity';
import { Vehicle } from './entities/vehicle.entity';
import { Tour } from './entities/tour.entity';
import { Booking } from './entities/booking.entity';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRoot({
        type: 'mysql',
        host: 'mysql-1c391abb-dilshansamarakoon123-2a19.f.aivencloud.com',
        port: 10663,
        username: 'avnadmin',
        password: 'AVNS_Zu7_3J8rJZbeTwFSISh',
        database: 'defaultdb',
        entities: [User, Role, Permission, Hotel, Room, Booking, Vehicle, Tour],
        synchronize: true,
        logging: false,
        ssl: { rejectUnauthorized: false }, 
      }),
    TypeOrmModule.forFeature([User, Role, Permission, Hotel, Room, Booking, Vehicle, Tour]),
    AuthModule,
    UserModule,
    RoleModule,
    HotelModule,
    VehicleModule,
    TourModule,
    BookingModule,
  ],
  providers: [DatabaseSeederService],
})
export class AppModule {}
