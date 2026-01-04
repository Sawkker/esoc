import { IsEnum, IsInt, IsOptional } from 'class-validator';
import { VoteType, EventRoleType } from '@prisma/client';

export class VoteEventDto {
    @IsEnum(VoteType)
    type: VoteType;

    @IsInt()
    candidateId: number;

    @IsOptional()
    @IsEnum(EventRoleType)
    roleType?: EventRoleType;
}
