import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { Role, RoleType } from '../../entities/role.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async findAll() {
    return this.userRepository.find({
      relations: ['role'],
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        roleAssigned: true,
        createdAt: true,
        roleId: true,
        role: {
          id: true,
          name: true,
          description: true
        }
      }
    });
  }

  async findOne(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['role'],
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        roleAssigned: true,
        createdAt: true,
        roleId: true,
        role: {
          id: true,
          name: true,
          description: true
        }
      }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateUser(id: number, updateData: Partial<User>) {
    const user = await this.findOne(id);
    
    // Prevent role changes through this method
    if (updateData.roleId || updateData.roleAssigned !== undefined) {
      throw new ForbiddenException('Role cannot be modified through this endpoint');
    }

    await this.userRepository.update(id, updateData);
    return this.findOne(id);
  }

  async deactivateUser(id: number) {
    const user = await this.findOne(id);
    
    // Prevent deactivating SuperAdmin
    if (user.role.name === RoleType.SUPER_ADMIN) {
      throw new ForbiddenException('Cannot deactivate SuperAdmin');
    }

    await this.userRepository.update(id, { isActive: false });
    return { message: 'User deactivated successfully' };
  }

  async activateUser(id: number) {
    await this.userRepository.update(id, { isActive: true });
    return { message: 'User activated successfully' };
  }

  async getUsersByRole(roleName: RoleType) {
    const role = await this.roleRepository.findOne({ where: { name: roleName } });
    
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return this.userRepository.find({
      where: { roleId: role.id },
      relations: ['role'],
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        roleAssigned: true,
        createdAt: true,
        roleId: true,
        role: {
          id: true,
          name: true,
          description: true
        }
      }
    });
  }
}