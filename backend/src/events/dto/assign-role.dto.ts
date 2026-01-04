import { IsEnum, IsInt } from 'class-validator';
import { EventRoleType } from '@prisma/client';

export class AssignRoleDto {
    @IsEnum(EventRoleType)
    roleType: EventRoleType;

    @IsInt()
    userId: number;
}
