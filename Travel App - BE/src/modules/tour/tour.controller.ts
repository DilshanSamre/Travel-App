import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Patch,
  Body, 
  Param, 
  Query,
  UseGuards, 
  Request,
  ParseIntPipe 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TourService } from './tour.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { TourType, TourStatus } from '../../entities/tour.entity';

@ApiTags('Guide Management')
@Controller('tours')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class TourController {
  constructor(private tourService: TourService) {}

  @Post()
  @RequirePermissions('create_tour', 'manage_all')
  @ApiOperation({ summary: 'Create a new tour' })
  @ApiOperation({ summary: 'Register a new tour and assign the user as guide' })
  @ApiResponse({ status: 201, description: 'Tour created successfully and user assigned as guide' })
  async createTour(@Request() req, @Body() createTourDto: CreateTourDto) {
    return this.tourService.createTour(req.user.sub, createTourDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tours with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, enum: TourType })
  @ApiQuery({ name: 'status', required: false, enum: TourStatus })
  async findAllTours(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('type') type?: TourType,
    @Query('status') status?: TourStatus,
  ) {
    return this.tourService.findAllTours(page, limit, type, status);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search tours' })
  @ApiQuery({ name: 'q', required: false, type: String })
  @ApiQuery({ name: 'type', required: false, enum: TourType })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  @ApiQuery({ name: 'languages', required: false, type: [String] })
  async searchTours(
    @Query('q') query?: string,
    @Query('type') type?: TourType,
    @Query('maxPrice') maxPrice?: number,
    @Query('languages') languages?: string[],
  ) {
    return this.tourService.searchTours(query, type, maxPrice, languages);
  }

  @Get('my-tours')
  @RequirePermissions('read_tour', 'manage_all')
  @ApiOperation({ summary: 'Get tours created by current guide' })
  async getMyTours(@Request() req) {
    return this.tourService.findToursByGuide(req.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get tour by ID' })
  async findTourById(@Param('id', ParseIntPipe) id: number) {
    return this.tourService.findTourById(id);
  }

  @Put(':id')
  @RequirePermissions('update_tour', 'manage_all')
  @ApiOperation({ summary: 'Update tour (Owner only)' })
  async updateTour(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body() updateTourDto: UpdateTourDto,
  ) {
    return this.tourService.updateTour(id, req.user.sub, updateTourDto);
  }

  @Delete(':id')
  @RequirePermissions('delete_tour', 'manage_all')
  @ApiOperation({ summary: 'Delete tour (Owner only)' })
  async deleteTour(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.tourService.deleteTour(id, req.user.sub);
  }

  @Patch(':id/availability')
  @RequirePermissions('update_tour', 'manage_all')
  @ApiOperation({ summary: 'Update tour availability' })
  async updateTourAvailability(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body('isAvailable') isAvailable: boolean,
  ) {
    return this.tourService.updateTourAvailability(id, req.user.sub, isAvailable);
  }

  @Get(':id/bookings')
  @RequirePermissions('read_tour', 'manage_all')
  @ApiOperation({ summary: 'Get all bookings for tour (Owner only)' })
  async getTourBookings(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.tourService.getTourBookings(id, req.user.sub);
  }

  @Patch('bookings/:bookingId/accept')
  @RequirePermissions('update_tour', 'manage_all')
  @ApiOperation({ summary: 'Accept booking request' })
  async acceptBooking(@Param('bookingId', ParseIntPipe) bookingId: number, @Request() req) {
    return this.tourService.acceptBooking(bookingId, req.user.sub);
  }

  @Patch('bookings/:bookingId/reject')
  @RequirePermissions('update_tour', 'manage_all')
  @ApiOperation({ summary: 'Reject booking request' })
  async rejectBooking(
    @Param('bookingId', ParseIntPipe) bookingId: number, 
    @Request() req,
    @Body('reason') reason?: string,
  ) {
    return this.tourService.rejectBooking(bookingId, req.user.sub, reason);
  }
}