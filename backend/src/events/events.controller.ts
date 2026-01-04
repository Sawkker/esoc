import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query, ParseIntPipe } from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { VoteEventDto } from './dto/vote-event.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('events')
@UseGuards(JwtAuthGuard)
export class EventsController {
    constructor(private readonly eventsService: EventsService) { }

    @Post()
    create(@Request() req: any, @Body() createEventDto: CreateEventDto) {
        return this.eventsService.create(req.user.id, createEventDto);
    }

    @Get()
    findAll(@Request() req: any, @Query('groupId', ParseIntPipe) groupId: number) {
        return this.eventsService.findAllByGroup(req.user.id, groupId);
    }

    @Get(':id')
    findOne(@Request() req: any, @Param('id', ParseIntPipe) id: number) {
        return this.eventsService.findOne(req.user.id, id);
    }
    @Post(':id/attendance')
    toggleAttendance(@Request() req: any, @Param('id', ParseIntPipe) id: number) {
        return this.eventsService.toggleAttendance(req.user.id, id);
    }

    @Post(':id/roles')
    assignRole(@Param('id', ParseIntPipe) id: number, @Body() assignRoleDto: AssignRoleDto) {
        return this.eventsService.assignRole(id, assignRoleDto.userId, assignRoleDto.roleType);
    }

    @Post(':id/apply')
    apply(@Request() req: any, @Param('id', ParseIntPipe) id: number, @Body('roleType') roleType: any) {
        return this.eventsService.applyForRole(req.user.id, id, roleType);
    }

    @Post(':id/vote')
    vote(@Request() req: any, @Param('id', ParseIntPipe) id: number, @Body() voteDto: VoteEventDto) {
        return this.eventsService.vote(req.user.id, id, voteDto);
    }

    @Post(':id/close')
    close(@Param('id', ParseIntPipe) id: number) {
        return this.eventsService.closeEvent(id);
    }

    @Post(':id/comments')
    addComment(@Request() req: any, @Param('id', ParseIntPipe) id: number, @Body('message') message: string) {
        return this.eventsService.addComment(req.user.id, id, message);
    }

    @Get(':id/comments')
    getComments(@Param('id', ParseIntPipe) id: number) {
        return this.eventsService.getComments(id);
    }
}
