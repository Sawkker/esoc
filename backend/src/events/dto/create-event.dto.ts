import { IsString, IsInt, IsOptional, IsDateString } from 'class-validator';

export class CreateEventDto {
    @IsInt()
    groupId: number;

    @IsString()
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsDateString()
    sportDateTime: string;

    @IsOptional()
    @IsString()
    sportLocation?: string;

    @IsOptional()
    @IsDateString()
    foodDateTime?: string;

    @IsOptional()
    @IsString()
    foodLocation?: string;

    @IsOptional()
    @IsString()
    type?: 'SPORT' | 'LUDIC' | 'GASTRONOMIC';
}
