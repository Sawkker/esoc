import { IsEmail, IsOptional, IsEnum } from 'class-validator';
import { GroupRole } from '@prisma/client';

export class AddMemberDto {
    @IsEmail()
    email: string;

    @IsOptional()
    @IsEnum(GroupRole)
    role?: GroupRole;
}
