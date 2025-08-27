import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Not } from 'typeorm';
import { Booking, BookingType, BookingStatus } from '../../entities/booking.entity';
import { Hotel } from '../../entities/hotel.entity';
import { Room } from '../../entities/room.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { Tour } from '../../entities/tour.entity';
import { User } from '../../entities/user.entity';
import { CreateHotelBookingDto } from './dto/create-hotel-booking.dto';
import { CreateVehicleBookingDto } from './dto/create-vehicle-booking.dto';
import { CreateTourBookingDto } from './dto/create-tour-booking.dto';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Hotel)
    private hotelRepository: Repository<Hotel>,
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(Vehicle)
    private vehicleRepository: Repository<Vehicle>,
    @InjectRepository(Tour)
    private tourRepository: Repository<Tour>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createHotelBooking(touristId: number, createBookingDto: CreateHotelBookingDto) {
    const { hotelId, roomId, startDate, endDate, guests, specialRequests } = createBookingDto;

    // Validate hotel and room
    const hotel = await this.hotelRepository.findOne({ where: { id: hotelId } });
    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    const room = await this.roomRepository.findOne({ where: { id: roomId, hotelId } });
    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (!room.isAvailable) {
      throw new BadRequestException('Room is not available');
    }

    // Check room availability for the dates
    const conflictingBookings = await this.bookingRepository.count({
      where: {
        roomId,
        status: BookingStatus.CONFIRMED,
        startDate: Between(new Date(startDate), new Date(endDate)),
      },
    });

    if (conflictingBookings > 0) {
      throw new BadRequestException('Room is not available for the selected dates');
    }

    // Calculate total amount
    const nights = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24));
    const totalAmount = room.pricePerNight * nights;
    const commissionAmount = totalAmount * 0.15; // 15% commission

    const booking = this.bookingRepository.create({
      type: BookingType.HOTEL,
      touristId,
      hotelId,
      roomId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      guests,
      totalAmount,
      commissionAmount,
      specialRequests,
    });

    return this.bookingRepository.save(booking);
  }

  async createVehicleBooking(touristId: number, createBookingDto: CreateVehicleBookingDto) {
    const { vehicleId, startDate, endDate, specialRequests } = createBookingDto;

    const vehicle = await this.vehicleRepository.findOne({ where: { id: vehicleId } });
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (!vehicle.isAvailable) {
      throw new BadRequestException('Vehicle is not available');
    }

    // Check vehicle availability for the dates
    const conflictingBookings = await this.bookingRepository.count({
      where: {
        vehicleId,
        status: BookingStatus.CONFIRMED,
        startDate: Between(new Date(startDate), new Date(endDate)),
      },
    });

    if (conflictingBookings > 0) {
      throw new BadRequestException('Vehicle is not available for the selected dates');
    }

    // Calculate total amount
    const days = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24));
    const totalAmount = vehicle.pricePerDay * days;
    const commissionAmount = totalAmount * 0.10; // 10% commission

    const booking = this.bookingRepository.create({
      type: BookingType.VEHICLE,
      touristId,
      vehicleId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      guests: 1,
      totalAmount,
      commissionAmount,
      specialRequests,
    });

    return this.bookingRepository.save(booking);
  }

  async createTourBooking(touristId: number, createBookingDto: CreateTourBookingDto) {
    const { tourId, startDate, guests, specialRequests } = createBookingDto;

    const tour = await this.tourRepository.findOne({ where: { id: tourId } });
    if (!tour) {
      throw new NotFoundException('Tour not found');
    }

    if (!tour.isAvailable) {
      throw new BadRequestException('Tour is not available');
    }

    if (guests > tour.maxGroupSize) {
      throw new BadRequestException(`Maximum group size is ${tour.maxGroupSize}`);
    }

    // Calculate end date based on tour duration
    const endDate = new Date(startDate);
    endDate.setHours(endDate.getHours() + tour.duration);

    // Calculate total amount
    const totalAmount = tour.pricePerPerson * guests;
    const commissionAmount = totalAmount * 0.12; // 12% commission

    const booking = this.bookingRepository.create({
      type: BookingType.TOUR,
      touristId,
      tourId,
      startDate: new Date(startDate),
      endDate,
      guests,
      totalAmount,
      commissionAmount,
      specialRequests,
    });

    return this.bookingRepository.save(booking);
  }

  async findUserBookings(userId: number) {
    return this.bookingRepository.find({
      where: { touristId: userId },
      relations: ['hotel', 'room', 'vehicle', 'tour'],
      order: { createdAt: 'DESC' },
    });
  }

  async findBookingById(id: number) {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: ['tourist', 'hotel', 'room', 'vehicle', 'tour'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  async cancelBooking(bookingId: number, userId: number, reason?: string) {
    const booking = await this.findBookingById(bookingId);

    if (booking.touristId !== userId) {
      throw new ForbiddenException('You can only cancel your own bookings');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking is already cancelled');
    }

    if (booking.status === BookingStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel completed booking');
    }

    await this.bookingRepository.update(bookingId, {
      status: BookingStatus.CANCELLED,
      cancellationReason: reason,
    });

    return { message: 'Booking cancelled successfully' };
  }

  async modifyBooking(bookingId: number, userId: number, updateData: any) {
    const booking = await this.findBookingById(bookingId);

    if (booking.touristId !== userId) {
      throw new ForbiddenException('You can only modify your own bookings');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Only pending bookings can be modified');
    }

    // Validate modification based on booking type
    if (updateData.startDate || updateData.endDate) {
      // Check availability for new dates
      if (booking.type === BookingType.HOTEL && booking.roomId) {
        const conflictingBookings = await this.bookingRepository.count({
          where: {
            roomId: booking.roomId,
            status: BookingStatus.CONFIRMED,
            id: Not(bookingId),
            startDate: Between(new Date(updateData.startDate), new Date(updateData.endDate)),
          },
        });

        if (conflictingBookings > 0) {
          throw new BadRequestException('Room is not available for the new dates');
        }
      }
    }

    await this.bookingRepository.update(bookingId, updateData);
    return this.findBookingById(bookingId);
  }

  async getAllBookings(page: number = 1, limit: number = 10, status?: BookingStatus, type?: BookingType) {
    const query = this.bookingRepository.createQueryBuilder('booking')
      .leftJoinAndSelect('booking.tourist', 'tourist')
      .leftJoinAndSelect('booking.hotel', 'hotel')
      .leftJoinAndSelect('booking.room', 'room')
      .leftJoinAndSelect('booking.vehicle', 'vehicle')
      .leftJoinAndSelect('booking.tour', 'tour');

    if (status) {
      query.andWhere('booking.status = :status', { status });
    }

    if (type) {
      query.andWhere('booking.type = :type', { type });
    }

    const [bookings, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('booking.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: bookings,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateBookingStatus(bookingId: number, status: BookingStatus) {
    const booking = await this.findBookingById(bookingId);
    
    await this.bookingRepository.update(bookingId, { status });
    return { message: `Booking status updated to ${status}` };
  }
}