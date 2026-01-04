import { Controller, Get, Post, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('groups')
@UseGuards(JwtAuthGuard)
export class GroupsController {
    constructor(private readonly groupsService: GroupsService) { }

    @Post()
    create(@Request() req: any, @Body() createGroupDto: CreateGroupDto) {
        return this.groupsService.create(req.user.id, createGroupDto);
    }

    @Get()
    findAll(@Request() req: any) {
        return this.groupsService.findAllByUser(req.user.id);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.groupsService.findOne(id);
    }
    @Post(':id/members')
    addMember(@Param('id', ParseIntPipe) id: number, @Body() addMemberDto: AddMemberDto) {
        return this.groupsService.addMember(id, addMemberDto.email, addMemberDto.role);
    }
}
