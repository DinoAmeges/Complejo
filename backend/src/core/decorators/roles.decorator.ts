import { SetMetadata } from '@nestjs/common';
import { user_role } from '../../common/enums/user-role.enum';

export const ROLES_KEY = 'roles';

/**
 * Define los roles permitidos para un endpoint
 */
export const Roles = (...roles: user_role[]) => SetMetadata(ROLES_KEY, roles);
