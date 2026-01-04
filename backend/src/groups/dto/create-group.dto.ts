import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateGroupDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    imageUrl?: string;
}
