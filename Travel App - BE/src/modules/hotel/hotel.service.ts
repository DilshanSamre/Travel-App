import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Hotel, HotelStatus } from '../../entities/hotel.entity';
import { Room, RoomStatus } from '../../entities/room.entity';
import { User } from '../../entities/user.entity';
import { Booking, BookingStatus } from '../../entities/booking.entity';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';

@Injectable()
export class HotelService {
  constructor(
    @InjectRepository(Hotel)
    private hotelRepository: Repository<Hotel>,
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  async createHotel(ownerId: number, createHotelDto: CreateHotelDto) {
    return this.hotelRepository.manager.transaction(async (manager) => {
      const owner = await manager.findOne(User, { where: { id: ownerId } });
      if (!owner) throw new NotFoundException('Owner not found');

      // Check roleAssigned
      if (owner.roleAssigned) {
        throw new BadRequestException('Role already assigned, cannot change role');
      }

      // Insert hotel
      const hotel = manager.create(Hotel, {
        ...createHotelDto,
        ownerId,
      });
      const savedHotel = await manager.save(hotel);

      // Update user roleId = 2 and roleAssigned = 1
      await manager.update(User, { id: ownerId }, { roleId: 2, roleAssigned: true });

      return savedHotel;
    });
  }


  async findAllHotels(page: number = 1, limit: number = 10, city?: string, status?: HotelStatus) {
    const query = this.hotelRepository.createQueryBuilder('hotel')
      .leftJoinAndSelect('hotel.owner', 'owner')
      .leftJoinAndSelect('hotel.rooms', 'rooms')
      .select([
        'hotel',
        'owner.id',
        'owner.firstName',
        'owner.lastName',
        'owner.email',
        'rooms'
      ]);

    if (city) {
      query.andWhere('hotel.city ILIKE :city', { city: `%${city}%` });
    }

    if (status) {
      query.andWhere('hotel.status = :status', { status });
    }

    const [hotels, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: hotels,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findHotelsByOwner(ownerId: number) {
    return this.hotelRepository.find({
      where: { ownerId },
      relations: ['rooms', 'bookings'],
    });
  }

  async findHotelById(id: number) {
    const hotel = await this.hotelRepository.findOne({
      where: { id },
      relations: ['owner', 'rooms', 'bookings'],
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    return hotel;
  }

  async updateHotel(id: number, ownerId: number, updateHotelDto: UpdateHotelDto) {
    const hotel = await this.findHotelById(id);

    if (hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You can only update your own hotels');
    }

    await this.hotelRepository.update(id, updateHotelDto);
    return this.findHotelById(id);
  }

  async deleteHotel(id: number, ownerId: number) {
    const hotel = await this.findHotelById(id);

    if (hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You can only delete your own hotels');
    }

    // Check for active bookings
    const activeBookings = await this.bookingRepository.count({
      where: {
        hotelId: id,
        status: BookingStatus.CONFIRMED,
      },
    });

    if (activeBookings > 0) {
      throw new BadRequestException('Cannot delete hotel with active bookings');
    }

    await this.hotelRepository.delete(id);
    return { message: 'Hotel deleted successfully' };
  }

  // Room management
  async createRoom(hotelId: number, ownerId: number, createRoomDto: CreateRoomDto) {
    const hotel = await this.findHotelById(hotelId);

    if (hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You can only add rooms to your own hotels');
    }

    const room = this.roomRepository.create({
      ...createRoomDto,
      hotelId,
    });

    return this.roomRepository.save(room);
  }

  async updateRoom(roomId: number, ownerId: number, updateRoomDto: UpdateRoomDto) {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['hotel'],
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (room.hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You can only update rooms in your own hotels');
    }

    await this.roomRepository.update(roomId, updateRoomDto);
    return this.roomRepository.findOne({ where: { id: roomId } });
  }

  async deleteRoom(roomId: number, ownerId: number) {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['hotel'],
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (room.hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You can only delete rooms in your own hotels');
    }

    // Check for active bookings
    const activeBookings = await this.bookingRepository.count({
      where: {
        roomId,
        status: BookingStatus.CONFIRMED,
      },
    });

    if (activeBookings > 0) {
      throw new BadRequestException('Cannot delete room with active bookings');
    }

    await this.roomRepository.delete(roomId);
    return { message: 'Room deleted successfully' };
  }

  async updateRoomAvailability(roomId: number, ownerId: number, isAvailable: boolean) {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['hotel'],
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (room.hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You can only update rooms in your own hotels');
    }

    await this.roomRepository.update(roomId, { 
      isAvailable,
      status: isAvailable ? RoomStatus.AVAILABLE : RoomStatus.OUT_OF_ORDER 
    });

    return { message: `Room availability updated to ${isAvailable ? 'available' : 'unavailable'}` };
  }

  async getHotelBookings(hotelId: number, ownerId: number) {
    const hotel = await this.findHotelById(hotelId);

    if (hotel.ownerId !== ownerId) {
      throw new ForbiddenException('You can only view bookings for your own hotels');
    }

    return this.bookingRepository.find({
      where: { hotelId },
      relations: ['tourist', 'room'],
      order: { createdAt: 'DESC' },
    });
  }

  async checkRoomAvailability(roomId: number, startDate: Date, endDate: Date) {
    const conflictingBookings = await this.bookingRepository.count({
      where: {
        roomId,
        status: BookingStatus.CONFIRMED,
        startDate: Between(startDate, endDate),
      },
    });

    return conflictingBookings === 0;
  }
}