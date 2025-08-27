import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Patch,
  Body, 
  Param, 
  Query,
  UseGuards, 
  Request,
  ParseIntPipe 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { BookingService } from './booking.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CreateHotelBookingDto } from './dto/create-hotel-booking.dto';
import { CreateVehicleBookingDto } from './dto/create-vehicle-booking.dto';
import { CreateTourBookingDto } from './dto/create-tour-booking.dto';
import { BookingStatus, BookingType } from '../../entities/booking.entity';

@ApiTags('Booking Management')
@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BookingController {
  constructor(private bookingService: BookingService) {}

  @Post('hotel')
  @RequirePermissions('create_itinerary', 'manage_all')
  @ApiOperation({ summary: 'Create hotel booking' })
  @ApiResponse({ status: 201, description: 'Hotel booking created successfully' })
  async createHotelBooking(@Request() req, @Body() createBookingDto: CreateHotelBookingDto) {
    return this.bookingService.createHotelBooking(req.user.sub, createBookingDto);
  }

  @Post('vehicle')
  @RequirePermissions('create_itinerary', 'manage_all')
  @ApiOperation({ summary: 'Create vehicle booking (Tourist only)' })
  @ApiResponse({ status: 201, description: 'Vehicle booking created successfully' })
  async createVehicleBooking(@Request() req, @Body() createBookingDto: CreateVehicleBookingDto) {
    return this.bookingService.createVehicleBooking(req.user.sub, createBookingDto);
  }

  @Post('tour')
  @RequirePermissions('create_itinerary', 'manage_all')
  @ApiOperation({ summary: 'Create tour booking (Tourist only)' })
  @ApiResponse({ status: 201, description: 'Tour booking created successfully' })
  async createTourBooking(@Request() req, @Body() createBookingDto: CreateTourBookingDto) {
    return this.bookingService.createTourBooking(req.user.sub, createBookingDto);
  }

  @Get()
  @RequirePermissions('manage_all')
  @ApiOperation({ summary: 'Get all bookings (SuperAdmin only)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: BookingStatus })
  @ApiQuery({ name: 'type', required: false, enum: BookingType })
  async getAllBookings(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('status') status?: BookingStatus,
    @Query('type') type?: BookingType,
  ) {
    return this.bookingService.getAllBookings(page, limit, status, type);
  }

  @Get('my-bookings')
  @RequirePermissions('read_itinerary', 'manage_all')
  @ApiOperation({ summary: 'Get current user bookings' })
  async getMyBookings(@Request() req) {
    return this.bookingService.findUserBookings(req.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking by ID' })
  async findBookingById(@Param('id', ParseIntPipe) id: number) {
    return this.bookingService.findBookingById(id);
  }

  @Patch(':id/cancel')
  @RequirePermissions('update_itinerary', 'manage_all')
  @ApiOperation({ summary: 'Cancel booking' })
  async cancelBooking(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body('reason') reason?: string,
  ) {
    return this.bookingService.cancelBooking(id, req.user.sub, reason);
  }

  @Put(':id')
  @RequirePermissions('update_itinerary', 'manage_all')
  @ApiOperation({ summary: 'Modify booking' })
  async modifyBooking(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body() updateData: any,
  ) {
    return this.bookingService.modifyBooking(id, req.user.sub, updateData);
  }

  @Patch(':id/status')
  @RequirePermissions('manage_all')
  @ApiOperation({ summary: 'Update booking status (SuperAdmin only)' })
  async updateBookingStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: BookingStatus,
  ) {
    return this.bookingService.updateBookingStatus(id, status);
  }
}