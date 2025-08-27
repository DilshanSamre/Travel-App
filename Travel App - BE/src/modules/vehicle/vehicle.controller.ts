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
import { VehicleService } from './vehicle.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehicleType, VehicleStatus } from '../../entities/vehicle.entity';

@ApiTags('Driver Management')
@Controller('vehicles')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class VehicleController {
  constructor(private vehicleService: VehicleService) {}

  @Post()
  @RequirePermissions('create_vehicle', 'manage_all')
  @ApiOperation({ summary: 'Register a new vehicle' })
  @ApiOperation({ summary: 'Register a new vehicle and assign the user as driver' })
  @ApiResponse({ status: 201, description: 'Vehicle registered successfully and user assigned as driver' })
  async createVehicle(@Request() req, @Body() createVehicleDto: CreateVehicleDto) {
    return this.vehicleService.createVehicle(req.user.sub, createVehicleDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all vehicles with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, enum: VehicleType })
  @ApiQuery({ name: 'status', required: false, enum: VehicleStatus })
  async findAllVehicles(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('type') type?: VehicleType,
    @Query('status') status?: VehicleStatus,
  ) {
    return this.vehicleService.findAllVehicles(page, limit, type, status);
  }

  @Get('my-vehicles')
  @RequirePermissions('read_vehicle', 'manage_all')
  @ApiOperation({ summary: 'Get vehicles owned by current driver' })
  async getMyVehicles(@Request() req) {
    return this.vehicleService.findVehiclesByDriver(req.user.sub);
  }

  @Get('trip-history')
  @RequirePermissions('read_vehicle', 'manage_all')
  @ApiOperation({ summary: 'Get trip history for driver' })
  async getTripHistory(@Request() req) {
    return this.vehicleService.getTripHistory(req.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get vehicle by ID' })
  async findVehicleById(@Param('id', ParseIntPipe) id: number) {
    return this.vehicleService.findVehicleById(id);
  }

  @Put(':id')
  @RequirePermissions('update_vehicle', 'manage_all')
  @ApiOperation({ summary: 'Update vehicle (Owner only)' })
  async updateVehicle(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body() updateVehicleDto: UpdateVehicleDto,
  ) {
    return this.vehicleService.updateVehicle(id, req.user.sub, updateVehicleDto);
  }

  @Delete(':id')
  @RequirePermissions('delete_vehicle', 'manage_all')
  @ApiOperation({ summary: 'Delete vehicle (Owner only)' })
  async deleteVehicle(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.vehicleService.deleteVehicle(id, req.user.sub);
  }

  @Patch(':id/availability')
  @RequirePermissions('update_vehicle', 'manage_all')
  @ApiOperation({ summary: 'Update vehicle availability' })
  async updateVehicleAvailability(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body('isAvailable') isAvailable: boolean,
  ) {
    return this.vehicleService.updateVehicleAvailability(id, req.user.sub, isAvailable);
  }

  @Get(':id/bookings')
  @RequirePermissions('read_vehicle', 'manage_all')
  @ApiOperation({ summary: 'Get all bookings for vehicle (Owner only)' })
  async getVehicleBookings(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.vehicleService.getVehicleBookings(id, req.user.sub);
  }

  @Patch('bookings/:bookingId/accept')
  @RequirePermissions('update_vehicle', 'manage_all')
  @ApiOperation({ summary: 'Accept booking request' })
  async acceptBooking(@Param('bookingId', ParseIntPipe) bookingId: number, @Request() req) {
    return this.vehicleService.acceptBooking(bookingId, req.user.sub);
  }

  @Patch('bookings/:bookingId/reject')
  @RequirePermissions('update_vehicle', 'manage_all')
  @ApiOperation({ summary: 'Reject booking request' })
  async rejectBooking(
    @Param('bookingId', ParseIntPipe) bookingId: number, 
    @Request() req,
    @Body('reason') reason?: string,
  ) {
    return this.vehicleService.rejectBooking(bookingId, req.user.sub, reason);
  }
}