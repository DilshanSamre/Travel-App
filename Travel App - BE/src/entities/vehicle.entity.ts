import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Booking } from './booking.entity';

export enum VehicleType {
  CAR = 'car',
  VAN = 'van',
  BUS = 'bus',
  MOTORCYCLE = 'motorcycle',
  TUKTUKTUK = 'tuktuk',
}

export enum VehicleStatus {
  AVAILABLE = 'available',
  BOOKED = 'booked',
  MAINTENANCE = 'maintenance',
  OUT_OF_SERVICE = 'out_of_service',
}

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  make: string;

  @Column()
  model: string;

  @Column()
  year: number;

  @Column({ unique: true })
  licensePlate: string;

  @Column({ type: 'enum', enum: VehicleType })
  type: VehicleType;

  @Column()
  capacity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  pricePerDay: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  pricePerKm: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'json' })
  Language_preference: string[];

  @Column({ type: 'text'})
  Location: string;

  @Column({ type: 'json', nullable: true })
  features: string[];

  @Column({ type: 'json', nullable: true })
  images: string[];

  @Column({ type: 'enum', enum: VehicleStatus, default: VehicleStatus.AVAILABLE })
  status: VehicleStatus;

  @Column({ default: true })
  isAvailable: boolean;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating: number;

  @Column({ default: 0 })
  reviewCount: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => User, user => user.vehicles)
  @JoinColumn({ name: 'driverId' })
  driver: User;

  @Column()
  driverId: number;

  @OneToMany(() => Booking, booking => booking.vehicle)
  bookings: Booking[];
}