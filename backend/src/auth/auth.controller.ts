import { Controller, Request, Post, UseGuards, Body, BadRequestException, Get, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Prisma } from '@prisma/client';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('login')
    async login(@Body() body: any) {
        // Simple direct login for now. In real app use LocalStrategy guard
        const user = await this.authService.validateUser(body.email, body.password);
        if (!user) {
            throw new BadRequestException('Invalid credentials');
        }
        return this.authService.login(user);
    }

    @Post('register')
    async register(@Body() createUserDto: Prisma.UserCreateInput) {
        return this.authService.register(createUserDto);
    }

    @Get('confirm')
    async confirm(@Query('token') token: string) {
        return this.authService.verifyEmail(token);
    }
}
