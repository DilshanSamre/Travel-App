import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle, VehicleStatus, VehicleType } from '../../entities/vehicle.entity';
import { User } from '../../entities/user.entity';
import { Booking, BookingStatus } from '../../entities/booking.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehicleService {
  constructor(
    @InjectRepository(Vehicle)
    private vehicleRepository: Repository<Vehicle>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
  ) {}

  async createVehicle(driverId: number, createVehicleDto: CreateVehicleDto) {
    return this.vehicleRepository.manager.transaction(async (manager) => {
      // Find the driver
      const driver = await manager.findOne(User, { where: { id: driverId } });
      if (!driver) throw new NotFoundException('Driver not found');

      // Check if role already assigned
      if (driver.roleAssigned) {
        throw new BadRequestException('Role already assigned, cannot change role');
      }

      // Check if license plate already exists
      const existingVehicle = await manager.findOne(Vehicle, { 
        where: { licensePlate: createVehicleDto.licensePlate } 
      });
      if (existingVehicle) {
        throw new BadRequestException('Vehicle with this license plate already exists');
      }

      // Create the vehicle
      const vehicle = manager.create(Vehicle, {
        ...createVehicleDto,
        driverId,
      });
      const savedVehicle = await manager.save(vehicle);

      // Update driver roleId = 3 (or whatever roleId for driver) and roleAssigned = true
      await manager.update(User, { id: driverId }, { roleId: 3, roleAssigned: true });

      return savedVehicle;
    });
  }


  async findAllVehicles(page: number = 1, limit: number = 10, type?: VehicleType, status?: VehicleStatus) {
    const query = this.vehicleRepository.createQueryBuilder('vehicle')
      .leftJoinAndSelect('vehicle.driver', 'driver')
      .select([
        'vehicle',
        'driver.id',
        'driver.firstName',
        'driver.lastName',
        'driver.email',
        'driver.phone'
      ]);

    if (type) {
      query.andWhere('vehicle.type = :type', { type });
    }

    if (status) {
      query.andWhere('vehicle.status = :status', { status });
    }

    const [vehicles, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: vehicles,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findVehiclesByDriver(driverId: number) {
    return this.vehicleRepository.find({
      where: { driverId },
      relations: ['bookings'],
    });
  }

  async findVehicleById(id: number) {
    const vehicle = await this.vehicleRepository.findOne({
      where: { id },
      relations: ['driver', 'bookings'],
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return vehicle;
  }

  async updateVehicle(id: number, driverId: number, updateVehicleDto: UpdateVehicleDto) {
    const vehicle = await this.findVehicleById(id);

    if (vehicle.driverId !== driverId) {
      throw new ForbiddenException('You can only update your own vehicles');
    }

    // Check license plate uniqueness if being updated
    if (updateVehicleDto.licensePlate && updateVehicleDto.licensePlate !== vehicle.licensePlate) {
      const existingVehicle = await this.vehicleRepository.findOne({
        where: { licensePlate: updateVehicleDto.licensePlate }
      });

      if (existingVehicle) {
        throw new BadRequestException('Vehicle with this license plate already exists');
      }
    }

    await this.vehicleRepository.update(id, updateVehicleDto);
    return this.findVehicleById(id);
  }

  async deleteVehicle(id: number, driverId: number) {
    const vehicle = await this.findVehicleById(id);

    if (vehicle.driverId !== driverId) {
      throw new ForbiddenException('You can only delete your own vehicles');
    }

    // Check for active bookings
    const activeBookings = await this.bookingRepository.count({
      where: {
        vehicleId: id,
        status: BookingStatus.CONFIRMED,
      },
    });

    if (activeBookings > 0) {
      throw new BadRequestException('Cannot delete vehicle with active bookings');
    }

    await this.vehicleRepository.delete(id);
    return { message: 'Vehicle deleted successfully' };
  }

  async updateVehicleAvailability(id: number, driverId: number, isAvailable: boolean) {
    const vehicle = await this.findVehicleById(id);

    if (vehicle.driverId !== driverId) {
      throw new ForbiddenException('You can only update your own vehicles');
    }

    await this.vehicleRepository.update(id, { 
      isAvailable,
      status: isAvailable ? VehicleStatus.AVAILABLE : VehicleStatus.OUT_OF_SERVICE 
    });

    return { message: `Vehicle availability updated to ${isAvailable ? 'available' : 'unavailable'}` };
  }

  async getVehicleBookings(vehicleId: number, driverId: number) {
    const vehicle = await this.findVehicleById(vehicleId);

    if (vehicle.driverId !== driverId) {
      throw new ForbiddenException('You can only view bookings for your own vehicles');
    }

    return this.bookingRepository.find({
      where: { vehicleId },
      relations: ['tourist'],
      order: { createdAt: 'DESC' },
    });
  }

  async acceptBooking(bookingId: number, driverId: number) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['vehicle'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.vehicle.driverId !== driverId) {
      throw new ForbiddenException('You can only manage bookings for your own vehicles');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Only pending bookings can be accepted');
    }

    await this.bookingRepository.update(bookingId, { status: BookingStatus.CONFIRMED });
    return { message: 'Booking accepted successfully' };
  }

  async rejectBooking(bookingId: number, driverId: number, reason?: string) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: ['vehicle'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.vehicle.driverId !== driverId) {
      throw new ForbiddenException('You can only manage bookings for your own vehicles');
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

  async getTripHistory(driverId: number) {
    return this.bookingRepository.find({
      where: {
        vehicle: { driverId },
        status: BookingStatus.COMPLETED,
      },
      relations: ['tourist', 'vehicle'],
      order: { createdAt: 'DESC' },
    });
  }
}