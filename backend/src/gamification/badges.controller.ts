import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { BadgesService } from './badges.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('gamification')
@UseGuards(JwtAuthGuard)
export class BadgesController {
    constructor(private readonly badgesService: BadgesService) {
        console.log('BadgesController initialized');
    }

    @Get('leaderboard')
    getLeaderboard() {
        return this.badgesService.getLeaderboard();
    }

    @Get('my-badges')
    getMyBadges(@Request() req: any) {
        return this.badgesService.getUserBadges(req.user.id);
    }

    @Get('my-profile')
    async getMyProfile(@Request() req: any) {
        const badges = await this.badgesService.getUserBadges(req.user.id);
        // We need user points too. 
        // Let's inject Prisma or UsersService or just query here for simplicity if allowed, 
        // but better to rely on Service.
        // Assuming badgesService has method or we add one.
        const user = await this.badgesService.getUserStats(req.user.id);
        return { ...user, badges };
    }

    @Get('user/:userId/badges')
    getUserBadges(@Param('userId') userId: string) {
        return this.badgesService.getUserBadges(+userId);
    }
}
