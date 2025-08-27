import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { Booking } from './booking.entity';

export enum TourType {
  CULTURAL = 'cultural',
  ADVENTURE = 'adventure',
  WILDLIFE = 'wildlife',
  BEACH = 'beach',
  HISTORICAL = 'historical',
  RELIGIOUS = 'religious',
  NATURE = 'nature',
}

export enum TourStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  CANCELLED = 'cancelled',
}

@Entity('tours')
export class Tour {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  Location_knowledge: string;

  @Column({ type: 'enum', enum: TourType })
  type: TourType;

  @Column()
  duration: number; // in hours

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  pricePerPerson: number;

  @Column()
  maxGroupSize: number;

  @Column({ type: 'json' })
  languages: string[];

  @Column({ type: 'json', nullable: true })
  itinerary: object[];

  @Column({ type: 'json', nullable: true })
  inclusions: string[];

  @Column({ type: 'json', nullable: true })
  exclusions: string[];

  @Column({ type: 'json', nullable: true })
  images: string[];

  @Column()
  startLocation: string;

  @Column({ nullable: true })
  endLocation: string;

  @Column({ type: 'enum', enum: TourStatus, default: TourStatus.ACTIVE })
  status: TourStatus;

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

  @ManyToOne(() => User, user => user.tours)
  @JoinColumn({ name: 'guideId' })
  guide: User;

  @Column()
  guideId: number;

  @OneToMany(() => Booking, booking => booking.tour)
  bookings: Booking[];
}