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
import { HotelService } from './hotel.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { HotelStatus } from '../../entities/hotel.entity';

@ApiTags('Hotel Management')
@Controller('hotels')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class HotelController {
  constructor(private hotelService: HotelService) {}

  @Post()
  @RequirePermissions('create_hotel', 'manage_all')
  @ApiOperation({ summary: 'Create a new hotel' })
  @ApiOperation({ summary: 'Register a new hotel and assign the user as owner' })
  @ApiResponse({ status: 201, description: 'Hotel created successfully and user assigned as owner' })
  async createHotel(@Request() req, @Body() createHotelDto: CreateHotelDto) {
    return this.hotelService.createHotel(req.user.sub, createHotelDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all hotels with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'city', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: HotelStatus })
  async findAllHotels(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('city') city?: string,
    @Query('status') status?: HotelStatus,
  ) {
    return this.hotelService.findAllHotels(page, limit, city, status);
  }

  @Get('my-hotels')
  @RequirePermissions('read_hotel', 'manage_all')
  @ApiOperation({ summary: 'Get hotels owned by current user' })
  async getMyHotels(@Request() req) {
    return this.hotelService.findHotelsByOwner(req.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get hotel by ID' })
  async findHotelById(@Param('id', ParseIntPipe) id: number) {
    return this.hotelService.findHotelById(id);
  }

  @Put(':id')
  @RequirePermissions('update_hotel', 'manage_all')
  @ApiOperation({ summary: 'Update hotel (Owner only)' })
  async updateHotel(
    @Param('id', ParseIntPipe) id: number,
    @Request() req,
    @Body() updateHotelDto: UpdateHotelDto,
  ) {
    return this.hotelService.updateHotel(id, req.user.sub, updateHotelDto);
  }

  @Delete(':id')
  @RequirePermissions('delete_hotel', 'manage_all')
  @ApiOperation({ summary: 'Delete hotel (Owner only)' })
  async deleteHotel(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.hotelService.deleteHotel(id, req.user.sub);
  }

  // Room management endpoints
  @Post(':hotelId/rooms')
  @RequirePermissions('create_hotel', 'manage_all')
  @ApiOperation({ summary: 'Add room to hotel' })
  async createRoom(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Request() req,
    @Body() createRoomDto: CreateRoomDto,
  ) {
    return this.hotelService.createRoom(hotelId, req.user.sub, createRoomDto);
  }

  @Put('rooms/:roomId')
  @RequirePermissions('update_hotel', 'manage_all')
  @ApiOperation({ summary: 'Update room details' })
  async updateRoom(
    @Param('roomId', ParseIntPipe) roomId: number,
    @Request() req,
    @Body() updateRoomDto: UpdateRoomDto,
  ) {
    return this.hotelService.updateRoom(roomId, req.user.sub, updateRoomDto);
  }

  @Delete('rooms/:roomId')
  @RequirePermissions('delete_hotel', 'manage_all')
  @ApiOperation({ summary: 'Delete room' })
  async deleteRoom(@Param('roomId', ParseIntPipe) roomId: number, @Request() req) {
    return this.hotelService.deleteRoom(roomId, req.user.sub);
  }

  @Patch('rooms/:roomId/availability')
  @RequirePermissions('update_hotel', 'manage_all')
  @ApiOperation({ summary: 'Update room availability' })
  async updateRoomAvailability(
    @Param('roomId', ParseIntPipe) roomId: number,
    @Request() req,
    @Body('isAvailable') isAvailable: boolean,
  ) {
    return this.hotelService.updateRoomAvailability(roomId, req.user.sub, isAvailable);
  }

  @Get(':id/bookings')
  @RequirePermissions('read_hotel', 'manage_all')
  @ApiOperation({ summary: 'Get all bookings for hotel (Owner only)' })
  async getHotelBookings(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.hotelService.getHotelBookings(id, req.user.sub);
  }
}