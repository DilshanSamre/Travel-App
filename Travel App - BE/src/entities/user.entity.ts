import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { OneToMany } from 'typeorm';
import { Role } from './role.entity';
import { Hotel } from './hotel.entity';
import { Vehicle } from './vehicle.entity';
import { Tour } from './tour.entity';
import { Booking } from './booking.entity';
import { Exclude } from 'class-transformer';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  password: string;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  roleAssigned: boolean; 

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => Role, role => role.users, { eager: true })
  @JoinColumn({ name: 'roleId' })
  role: Role;

  @Column()
  roleId: number;

  @OneToMany(() => Hotel, hotel => hotel.owner)
  hotels: Hotel[];

  @OneToMany(() => Vehicle, vehicle => vehicle.driver)
  vehicles: Vehicle[];

  @OneToMany(() => Tour, tour => tour.guide)
  tours: Tour[];

  @OneToMany(() => Booking, booking => booking.tourist)
  bookings: Booking[];
}