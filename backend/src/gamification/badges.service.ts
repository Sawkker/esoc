import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BadgesService implements OnModuleInit {
    constructor(private prisma: PrismaService) { }

    async onModuleInit() {
        await this.seedBadges();
    }

    async seedBadges() {
        // Define default badges
        const badges = [
            { slug: 'mvp-gold', name: 'MVP Gold', description: 'Elegido Figura del partido', points: 10, iconUrl: '🏆' },
            { slug: 'top-scorer', name: 'Goleador', description: 'Más goles en un partido', points: 5, iconUrl: '⚽' },
            { slug: 'master-chef', name: 'Master Chef', description: 'El mejor asador', points: 5, iconUrl: '👨‍🍳' },
            { slug: 'host-pro', name: 'Anfitrión Pro', description: 'Casa impecable', points: 5, iconUrl: '🏠' },
            { slug: 'designated-driver', name: 'Transportista', description: 'El conductor designado', points: 3, iconUrl: '🚗' },
            { slug: 'market-guru', name: 'Guru de Compras', description: 'Encargado de las compras', points: 3, iconUrl: '🛒' },
            { slug: 'party-animal', name: 'Alma de la Fiesta', description: 'MVP del evento lúdico', points: 5, iconUrl: '🎉' },
        ];

        for (const badge of badges) {
            await this.prisma.badge.upsert({
                where: { slug: badge.slug },
                update: {},
                create: badge,
            });
        }
    }

    async awardBadge(userId: number, badgeSlug: string, eventId?: number) {
        const badge = await this.prisma.badge.findUnique({ where: { slug: badgeSlug } });
        if (!badge) return;

        // Check if already has it for this event (if eventId provided)
        if (eventId) {
            const existing = await this.prisma.userBadge.findFirst({
                where: { userId, badgeId: badge.id, eventId }
            });
            if (existing) return;
        }

        // Award badge
        await this.prisma.userBadge.create({
            data: {
                userId,
                badgeId: badge.id,
                eventId,
            }
        });

        // Update user points
        await this.prisma.user.update({
            where: { id: userId },
            data: { totalPoints: { increment: badge.points } }
        });
    }

    async getLeaderboard() {
        return this.prisma.user.findMany({
            orderBy: { totalPoints: 'desc' },
            select: {
                id: true,
                name: true,
                avatarUrl: true,
                totalPoints: true,
                badges: {
                    include: { badge: true }
                }
            },
            take: 20
        });
    }

    async getUserBadges(userId: number) {
        return this.prisma.userBadge.findMany({
            where: { userId },
            include: { badge: true, event: true },
            orderBy: { earnedAt: 'desc' }
        });
    }

    async getUserStats(userId: number) {
        return this.prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, avatarUrl: true, totalPoints: true }
        });
    }
}
