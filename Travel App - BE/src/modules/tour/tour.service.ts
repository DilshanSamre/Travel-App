import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tour, TourStatus, TourType } from '../../entities/tour.entity';
import { User } from '../../entities/user.entity';
import { Booking, BookingStatus } from '../../entities/booking.entity';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';

@Injectable()
export class TourService {
  constructor(
    @InjectRepository(Tour)
    private tourRepository: Repository<Tour>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

    async createTour(guideId: number, createTourDto: CreateTourDto) {
      return this.tourRepository.manager.transaction(async (manager) => {
        // Find the guide
        const guide = await manager.findOne(User, { where: { id: guideId } });
        if (!guide) throw new NotFoundException('Guide not found');

        // Check if role already assigned
        if (guide.roleAssigned) {
          throw new BadRequestException('Role already assigned, cannot change role');
        }

        // Create the tour
        const tour = manager.create(Tour, {
          ...createTourDto,
          guideId,
        });
        const savedTour = await manager.save(tour);

        // Update guide roleId = 2 and roleAssigned = 1
        await manager.update(User, { id: guideId }, { roleId: 2, roleAssigned: true });

        return savedTour;
      });
    }



  async findAllTours(page: number = 1, limit: number = 10, type?: TourType, status?: TourStatus) {
    const query = this.tourRepository.createQueryBuilder('tour')
      .leftJoinAndSelect('tour.guide', 'guide')
      .select([
        'tour',
        'guide.id',
        'guide.firstName',
        'guide.lastName',
        'guide.email',
        'guide.phone'
      ]);

    if (type) {
      query.andWhere('tour.type = :type', { type });
    }

    if (status) {
      query.andWhere('tour.status = :status', { status });
    }

    const [tours, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: tours,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findToursByGuide(guideId: number) {
    return this.tourRepository.find({
      where: { guideId },
      relations: ['bookings'],
    });
  }

  async findTourById(id: number) {
    const tour = await this.tourRepository.findOne({
      where: { id },
      relations: ['guide', 'bookings'],
    });

    if (!tour) {
      throw new NotFoundException('Tour not found');
    }

    return tour;
  }

  async updateTour(id: number, guideId: number, updateTourDto: UpdateTourDto) {
    const tour = await this.findTourById(id);

    if (tour.guideId !== guideId) {
      throw new ForbiddenException('You can only update your own tours');
    }

    await this.tourRepository.update(id, updateTourDto);
    return this.findTourById(id);
  }

  async deleteTour(id: number, guideId: number) {
    const tour = await this.findTourById(id);

    if (tour.guideId !== guideId) {
      throw new ForbiddenException('You can only delete your own tours');
    }

    // Check for active bookings
    const activeBookings = await this.bookingRepository.count({
      where: {
        tourId: id,
        status: BookingStatus.CONFIRMED,
      },
    });

    if (activeBookings > 0) {
      throw new BadRequestException('Cannot delete tour with active bookings');
    }

    await this.tourRepository.delete(id);
    return { message: 'Tour deleted successfully' };
  }

  async updateTourAvailability(id: number, guideId: number, isAvailable: boolean) {
    const tour = await this.findTourById(id);

    if (tour.guideId !== guideId) {
      throw new ForbiddenException('You can only update your own tours');
    }

    await this.tourRepository.update(id, { 
      isAvailable,
      status: isAvailable ? TourStatus.ACTIVE : TourStatus.INACTIVE 
    });

    return { message: `Tour availability updated to ${isAvailable ? 'available' : 'unavailable'}` };
  }

  async getTourBookings(tourId: number, guideId: number) {
    const tour = await this.findTourById(tourId);

    if (tour.guideId !== guideId) {
      throw new ForbiddenException('You can only view bookings for your own tours');
    }

    return this.bookingRepository.find({
      where: { tourId },
      relations: ['tourist'],
      order: { createdAt: 'DESC' },
    });
  }

  async acceptBooking(bookingId: number, guideId: number) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['tour'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.tour.guideId !== guideId) {
      throw new ForbiddenException('You can only manage bookings for your own tours');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Only pending bookings can be accepted');
    }

    await this.bookingRepository.update(bookingId, { status: BookingStatus.CONFIRMED });
    return { message: 'Booking accepted successfully' };
  }

  async rejectBooking(bookingId: number, guideId: number, reason?: string) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['tour'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.tour.guideId !== guideId) {
      throw new ForbiddenException('You can only manage bookings for your own tours');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Only pending bookings can be rejected');
    }

    await this.bookingRepository.update(bookingId, { 
      status: BookingStatus.REJECTED,
      cancellationReason: reason 
    });

    return { message: 'Booking rejected successfully' };
  }

  async searchTours(query: string, type?: TourType, maxPrice?: number, languages?: string[]) {
    const searchQuery = this.tourRepository.createQueryBuilder('tour')
      .leftJoinAndSelect('tour.guide', 'guide')
      .where('tour.status = :status', { status: TourStatus.ACTIVE })
      .andWhere('tour.isAvailable = :isAvailable', { isAvailable: true });

    if (query) {
      searchQuery.andWhere(
        '(tour.title ILIKE :query OR tour.description ILIKE :query OR tour.startLocation ILIKE :query)',
        { query: `%${query}%` }
      );
    }

    if (type) {
      searchQuery.andWhere('tour.type = :type', { type });
    }

    if (maxPrice) {
      searchQuery.andWhere('tour.pricePerPerson <= :maxPrice', { maxPrice });
    }

    if (languages && languages.length > 0) {
      searchQuery.andWhere('tour.languages && :languages', { languages });
    }

    return searchQuery.getMany();
  }
}