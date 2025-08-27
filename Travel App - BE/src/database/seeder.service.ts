import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, RoleType } from '../entities/role.entity';
import { Permission, PermissionAction, ResourceType } from '../entities/permission.entity';
import { User } from '../entities/user.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class DatabaseSeederService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseSeederService.name);

  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    try {
      await this.seed();
    } catch (error) {
      this.logger.error('Failed to seed database:', error);
    }
  }

  async seed() {
    await this.seedRoles();
    await this.seedPermissions();
    await this.assignPermissionsToRoles();
    await this.createSuperAdmin();
  }

  private async seedRoles() {
    const roles = [
      { name: RoleType.SUPER_ADMIN, description: 'Super Administrator with full access' },
      { name: RoleType.HOTEL_OWNER, description: 'Hotel owner managing hotel properties' },
      { name: RoleType.DRIVER, description: 'Driver providing transportation services' },
      { name: RoleType.USER, description: 'Default user role before specific role assignment' },
      { name: RoleType.GUIDE, description: 'Tour guide providing tour services' },
      { name: RoleType.TOURIST, description: 'Tourist using the platform services' },
    ];

    for (const roleData of roles) {
      const existingRole = await this.roleRepository.findOne({ where: { name: roleData.name } });
      if (!existingRole) {
        const role = this.roleRepository.create(roleData);
        await this.roleRepository.save(role);
        this.logger.log(`✅ Created role: ${roleData.name}`);
      }
    }
  }

  private async seedPermissions() {
    const permissions = [
      { name: 'manage_all', description: 'Manage all resources', resource: ResourceType.ALL, action: PermissionAction.MANAGE },
      { name: 'create_user', description: 'Create users', resource: ResourceType.USER, action: PermissionAction.CREATE },
      { name: 'read_user', description: 'Read users', resource: ResourceType.USER, action: PermissionAction.READ },
      { name: 'update_user', description: 'Update users', resource: ResourceType.USER, action: PermissionAction.UPDATE },
      { name: 'delete_user', description: 'Delete users', resource: ResourceType.USER, action: PermissionAction.DELETE },
      { name: 'create_hotel', description: 'Create hotels', resource: ResourceType.HOTEL, action: PermissionAction.CREATE },
      { name: 'read_hotel', description: 'Read hotels', resource: ResourceType.HOTEL, action: PermissionAction.READ },
      { name: 'update_hotel', description: 'Update hotels', resource: ResourceType.HOTEL, action: PermissionAction.UPDATE },
      { name: 'delete_hotel', description: 'Delete hotels', resource: ResourceType.HOTEL, action: PermissionAction.DELETE },
      { name: 'create_vehicle', description: 'Create vehicles', resource: ResourceType.VEHICLE, action: PermissionAction.CREATE },
      { name: 'read_vehicle', description: 'Read vehicles', resource: ResourceType.VEHICLE, action: PermissionAction.READ },
      { name: 'update_vehicle', description: 'Update vehicles', resource: ResourceType.VEHICLE, action: PermissionAction.UPDATE },
      { name: 'delete_vehicle', description: 'Delete vehicles', resource: ResourceType.VEHICLE, action: PermissionAction.DELETE },
      { name: 'create_tour', description: 'Create tours', resource: ResourceType.TOUR, action: PermissionAction.CREATE },
      { name: 'read_tour', description: 'Read tours', resource: ResourceType.TOUR, action: PermissionAction.READ },
      { name: 'update_tour', description: 'Update tours', resource: ResourceType.TOUR, action: PermissionAction.UPDATE },
      { name: 'delete_tour', description: 'Delete tours', resource: ResourceType.TOUR, action: PermissionAction.DELETE },
      { name: 'create_itinerary', description: 'Create itineraries', resource: ResourceType.ITINERARY, action: PermissionAction.CREATE },
      { name: 'read_itinerary', description: 'Read itineraries', resource: ResourceType.ITINERARY, action: PermissionAction.READ },
      { name: 'update_itinerary', description: 'Update itineraries', resource: ResourceType.ITINERARY, action: PermissionAction.UPDATE },
      { name: 'delete_itinerary', description: 'Delete itineraries', resource: ResourceType.ITINERARY, action: PermissionAction.DELETE },
    ];

    for (const permData of permissions) {
      const existingPerm = await this.permissionRepository.findOne({ where: { name: permData.name } });
      if (!existingPerm) {
        const permission = this.permissionRepository.create(permData);
        await this.permissionRepository.save(permission);
        this.logger.log(`✅ Created permission: ${permData.name}`);
      }
    }
  }

  private async assignPermissionsToRoles() {
    const superAdminRole = await this.roleRepository.findOne({ 
      where: { name: RoleType.SUPER_ADMIN },
      relations: ['permissions']
    });
    const allPermissions = await this.permissionRepository.find();
    
    if (superAdminRole) {
      superAdminRole.permissions = allPermissions;
      await this.roleRepository.save(superAdminRole);
      this.logger.log('✅ Assigned all permissions to SuperAdmin');
    }

    await this.assignRolePermissions(RoleType.USER, ['create_hotel', 'create_vehicle', 'create_tour', 'create_itinerary'])
    await this.assignRolePermissions(RoleType.HOTEL_OWNER, ['read_hotel', 'update_hotel', 'delete_hotel']);
    await this.assignRolePermissions(RoleType.DRIVER, ['read_vehicle', 'update_vehicle', 'delete_vehicle']);
    await this.assignRolePermissions(RoleType.GUIDE, ['read_tour', 'update_tour', 'delete_tour']);
    await this.assignRolePermissions(RoleType.TOURIST, ['read_itinerary', 'update_itinerary']);
  }

  private async assignRolePermissions(roleName: RoleType, permissionNames: string[]) {
    const role = await this.roleRepository.findOne({ 
      where: { name: roleName },
      relations: ['permissions']
    });
    
    if (role) {
      const permissions = await this.permissionRepository.find({
        where: permissionNames.map(name => ({ name }))
      });
      role.permissions = permissions;
      await this.roleRepository.save(role);
      this.logger.log(`✅ Assigned permissions to ${roleName}: ${permissionNames.join(', ')}`);
    }
  }

  private async createSuperAdmin() {
    const existingSuperAdmin = await this.userRepository.findOne({ where: { email: 'superadmin@tourism.com' } });

    if (!existingSuperAdmin) {
      const superAdminRole = await this.roleRepository.findOne({ where: { name: RoleType.SUPER_ADMIN } });
      if (superAdminRole) {
        const hashedPassword = await bcrypt.hash('SuperAdmin123!', 12);
        const superAdmin = this.userRepository.create({
          email: 'superadmin@tourism.com',
          password: hashedPassword,
          firstName: 'Super',
          lastName: 'Admin',
          roleId: superAdminRole.id,
          roleAssigned: true,
          isActive: true,
        });
        await this.userRepository.save(superAdmin);
        this.logger.log('✅ SuperAdmin created: superadmin@tourism.com / SuperAdmin123!');
      }
    }
  }
}
