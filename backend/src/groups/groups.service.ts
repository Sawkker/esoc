import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { GroupRole } from '@prisma/client';

@Injectable()
export class GroupsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: number, createGroupDto: CreateGroupDto) {
        return this.prisma.$transaction(async (tx) => {
            const group = await tx.group.create({
                data: {
                    name: createGroupDto.name,
                    imageUrl: createGroupDto.imageUrl,
                },
            });

            await tx.groupMember.create({
                data: {
                    userId,
                    groupId: group.id,
                    role: GroupRole.ADMIN,
                },
            });

            return group;
        });
    }

    async findAllByUser(userId: number) {
        return this.prisma.group.findMany({
            where: {
                members: {
                    some: {
                        userId,
                    },
                },
            },
            include: {
                _count: {
                    select: { members: true },
                },
            },
        });
    }

    async findOne(id: number) {
        return this.prisma.group.findUnique({
            where: { id },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                avatarUrl: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async addMember(groupId: number, email: string, role: GroupRole = GroupRole.MEMBER) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new Error('User not found');
        }

        return this.prisma.groupMember.create({
            data: {
                groupId,
                userId: user.id,
                role,
            },
        });
    }
}
