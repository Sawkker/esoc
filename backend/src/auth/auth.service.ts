import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { MailerService } from '@nestjs-modules/mailer';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private mailerService: MailerService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findOne(email);
        if (user && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async login(user: any) {
        const payload = { email: user.email, sub: user.id };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            }
        };
    }

    async register(data: Prisma.UserCreateInput) {
        const existingUser = await this.usersService.findOne(data.email);
        if (existingUser) {
            throw new ConflictException('User already exists');
        }
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const confirmationToken = crypto.randomUUID();

        const user = await this.usersService.create({
            ...data,
            password: hashedPassword,
            confirmationToken,
            isEmailConfirmed: false,
        });

        const url = `http://localhost:3000/auth/confirm?token=${confirmationToken}`;

        await this.mailerService.sendMail({
            to: user.email,
            subject: 'Welcome to ESOC! Confirm your Email',
            html: `<p>Welcome ${user.name},</p>
                   <p>Please click the link below to confirm your email:</p>
                   <p><a href="${url}">Confirm Email</a></p>`,
        });

        const { password, ...result } = user;
        return result;
    }

    async verifyEmail(token: string) {
        const user = await this.usersService.findByConfirmationToken(token);
        if (!user) {
            throw new BadRequestException('Invalid token');
        }
        await this.usersService.update(user.id, {
            isEmailConfirmed: true,
            confirmationToken: null,
        });
        return { message: 'Email confirmed successfully' };
    }
}
