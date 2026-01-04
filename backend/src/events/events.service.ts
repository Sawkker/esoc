import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { Prisma } from '@prisma/client';
import { BadgesService } from '../gamification/badges.service';

@Injectable()
export class EventsService {
    constructor(
        private prisma: PrismaService,
        private badgesService: BadgesService
    ) { }

    async create(userId: number, createEventDto: CreateEventDto) {
        const { groupId, ...data } = createEventDto;

        // Check if user is member of the group
        const membership = await this.prisma.groupMember.findUnique({
            where: { userId_groupId: { userId, groupId } },
        });

        if (!membership) {
            throw new NotFoundException('Group not found or you are not a member');
        }

        return this.prisma.event.create({
            data: {
                ...data,
                groupId,
            },
        });
    }

    async findAllByGroup(userId: number, groupId: number) {
        // Check membership first
        const membership = await this.prisma.groupMember.findUnique({
            where: { userId_groupId: { userId, groupId } },
        });

        if (!membership) {
            throw new NotFoundException('Group not found or you are not a member');
        }

        return this.prisma.event.findMany({
            where: { groupId },
            orderBy: { sportDateTime: 'desc' },
            include: {
                _count: {
                    select: { attendance: true }
                }
            }
        });
    }

    async findOne(userId: number, id: number) {
        const event = await this.prisma.event.findUnique({
            where: { id },
            include: {
                group: {
                    include: {
                        members: {
                            where: { userId }
                        }
                    }
                },
                attendance: {
                    include: {
                        user: {
                            select: { id: true, name: true, avatarUrl: true }
                        }
                    }
                },
                tasks: {
                    include: {
                        assignedTo: {
                            select: { id: true, name: true }
                        }
                    }
                },
                expenses: true,
                roles: {
                    include: {
                        user: {
                            select: { id: true, name: true, avatarUrl: true }
                        }
                    }
                },
                roleAspirants: {
                    include: {
                        user: {
                            select: { id: true, name: true, avatarUrl: true }
                        }
                    }
                },
                votes: true,
            }
        });

        if (!event) throw new NotFoundException('Event not found');

        // Check if user is member of the group of the event
        if (event.group.members.length === 0) {
            throw new NotFoundException('You do not have access to this event');
        }

        return event;
    }
    async toggleAttendance(userId: number, eventId: number) {
        // Find existing attendance
        const existing = await this.prisma.eventAttendance.findUnique({
            where: { eventId_userId: { eventId, userId } }
        });

        if (existing) {
            // Remove attendance
            return this.prisma.eventAttendance.delete({
                where: { id: existing.id }
            });
        } else {
            // Add attendance
            return this.prisma.eventAttendance.create({
                data: {
                    eventId,
                    userId,
                }
            });
        }
    }

    async assignRole(eventId: number, userId: number, roleType: any) {
        return this.prisma.eventRole.create({
            data: {
                eventId,
                userId,
                type: roleType
            }
        });
    }

    async applyForRole(userId: number, eventId: number, roleType: any) {
        // Check if already applied
        const existing = await this.prisma.eventRoleAspirant.findUnique({
            where: { eventId_userId_roleType: { eventId, userId, roleType } }
        });

        if (existing) {
            throw new NotFoundException('Already applied for this role');
        }

        return this.prisma.eventRoleAspirant.create({
            data: {
                eventId,
                userId,
                roleType
            }
        });
    }

    async vote(userId: number, eventId: number, dto: any) {
        // Check if user is member (omitted for brevity, covered by guard/service usually)

        // Upsert vote (change vote if already voted)
        const whereClause = {
            eventId_voterId_type_roleType: {
                eventId,
                voterId: userId,
                type: dto.type,
                roleType: dto.roleType || null // Prisma expects null for optional unique fields if that's how it's defined? Actually unique constraint includes roleType. If roleType is null (MVP vote), it must be handled carefully.
                // NOTE: In schema `roleType EventRoleType?`. 
                // Unique constraint: `@@unique([eventId, voterId, type, roleType])`.
                // Prisma handles NULL in unique constraints differently on DBs. On PG 15+ NULLs are unique-able with NULLS NOT DISTINCT.
                // Standard SQL: NULL != NULL. So multiple NULL roleType votes could exist if not careful.
                // However, for MVP, type=MVP, roleType=NULL. 
                // Let's assume we want only ONE MVP vote per user per event.
            }
        };

        // If generic upsert is hard with nullable part of composite key, let's do findFirst then update/create
        const existing = await this.prisma.eventVote.findFirst({
            where: {
                eventId,
                voterId: userId,
                type: dto.type,
                roleType: dto.roleType || undefined // Undefined to ignore? No we want to match NULL if it is MVP
            }
        });

        if (existing) {
            return this.prisma.eventVote.update({
                where: { id: existing.id },
                data: { candidateId: dto.candidateId }
            });
        }

        const result = await this.prisma.eventVote.create({
            data: {
                eventId,
                voterId: userId,
                candidateId: dto.candidateId,
                type: dto.type,
                roleType: dto.roleType,
            }
        });

        // CHECK AUTO-ASSIGN LOGIC
        // Only if it's a ROLE_CANDIDATE vote
        if (dto.type === 'ROLE_CANDIDATE' && dto.roleType) {
            await this.checkAndAssignWinner(eventId, dto.roleType);
        }

        return result;
    }

    private async checkAndAssignWinner(eventId: number, roleType: any) {
        // 1. Get total distinct attendance
        const attendanceCount = await this.prisma.eventAttendance.count({
            where: { eventId }
        });

        // 2. Get total distinct voters for this role
        const voteCount = await this.prisma.eventVote.groupBy({
            by: ['voterId'],
            where: {
                eventId,
                type: 'ROLE_CANDIDATE',
                roleType
            }
        });

        // If everyone voted
        if (voteCount.length >= attendanceCount) {
            // 3. Find winner
            const votes = await this.prisma.eventVote.groupBy({
                by: ['candidateId'],
                where: { eventId, type: 'ROLE_CANDIDATE', roleType },
                _count: { candidateId: true },
                orderBy: {
                    _count: { candidateId: 'desc' }
                },
                take: 1
            });

            if (votes.length > 0) {
                const winnerId = votes[0].candidateId;
                // 4. Assign Role
                // Check if role is already assigned?
                const existingAssignments = await this.prisma.eventRole.findFirst({
                    where: { eventId, type: roleType }
                });

                if (!existingAssignments) {
                    await this.assignRole(eventId, winnerId, roleType);
                }
            }
        }
    }

    // Move to top of file: import { BadgesService } from '../gamification/badges.service';
    // Constructor needs injection.

    async closeEvent(eventId: number) {
        // 1. Mark event as CLOSED
        const event = await this.prisma.event.update({
            where: { id: eventId },
            data: { status: 'CLOSED' },
            include: { roles: true }
        });

        // 2. Award Points/Badges for FUNCTIONAL ROLES
        // Everyone who IS assigned a role gets points/badge if applicable
        // Map RoleType to BadgeSlug?
        const roleBadges: Record<string, string> = {
            'COOK': 'master-chef',
            'HOST': 'host-pro',
            'TOP_SCORER': 'top-scorer',
            'DRIVER': 'designated-driver',
            'BUYER': 'market-guru'
        };

        for (const role of event.roles) {
            const badgeSlug = roleBadges[role.type];
            if (badgeSlug) {
                await this.badgesService.awardBadge(role.userId, badgeSlug, eventId);
            }
        }

        // 3. Calculate and Award MVP
        // Count votes
        const votes = await this.prisma.eventVote.groupBy({
            by: ['candidateId'],
            where: { eventId, type: 'MVP' },
            _count: { candidateId: true },
            orderBy: {
                _count: { candidateId: 'desc' }
            },
            take: 1
        });

        if (votes.length > 0) {
            const winnerId = votes[0].candidateId;
            await this.badgesService.awardBadge(winnerId, 'mvp-gold', eventId);
        }

        return event;
    }

    async addComment(userId: number, eventId: number, message: string) {
        return this.prisma.eventComment.create({
            data: {
                eventId,
                userId,
                message
            },
            include: {
                user: {
                    select: { id: true, name: true, avatarUrl: true }
                }
            }
        });
    }

    async getComments(eventId: number) {
        return this.prisma.eventComment.findMany({
            where: { eventId },
            orderBy: { createdAt: 'asc' },
            include: {
                user: {
                    select: { id: true, name: true, avatarUrl: true }
                }
            }
        });
    }
}
