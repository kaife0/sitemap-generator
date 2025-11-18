import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { RegisterDto, LoginDto } from './dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { Logger } from '@nestjs/common';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password } = registerDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        createdAt: true,
      },
    });

    return {
      message: 'User registered successfully',
      user,
    };
  }

  async login(loginDto: LoginDto, ip: string) {
    const { email, password } = loginDto;

    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate tokens
    const accessToken = await this.generateAccessToken(user.id, user.email);
    const refreshToken = await this.generateRefreshToken(user.id, ip);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      },
    };
  }

  async refreshToken(refreshToken: string, ip: string) {
    // Find refresh token
    const tokenRecord = await this.prisma.refreshToken.findFirst({
      where: {
        tokenHash: await this.hashToken(refreshToken),
        revoked: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        user: true,
      },
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Check for token reuse (security measure)
    if (tokenRecord.lastUsedAt) {
      // Token has been used before - revoke all tokens for this user
      await this.revokeAllUserTokens(tokenRecord.userId);
      throw new UnauthorizedException('Token reuse detected - all sessions revoked');
    }

    // Update token usage
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: {
        lastUsedAt: new Date(),
        lastUsedIp: ip,
      },
    });

    // Generate new tokens
    const newAccessToken = await this.generateAccessToken(
      tokenRecord.userId,
      tokenRecord.user.email,
    );
    const newRefreshToken = await this.generateRefreshToken(tokenRecord.userId, ip);

    // Mark old token as replaced
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: {
        replacedById: (await this.prisma.refreshToken.findFirst({
          where: { tokenHash: await this.hashToken(newRefreshToken) },
        }))?.id,
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken: string) {
    const tokenHash = await this.hashToken(refreshToken);
    
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash },
      data: { revoked: true },
    });
  }

  private async generateAccessToken(userId: string, email: string): Promise<string> {
    const payload = {
      sub: userId,
      email,
      type: 'access',
    };

    return this.jwtService.signAsync(payload);
  }

  private async generateRefreshToken(userId: string, ip: string): Promise<string> {
    const token = uuidv4();
    const tokenHash = await this.hashToken(token);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
        lastUsedIp: ip,
      },
    });

    return token;
  }

  private async hashToken(token: string): Promise<string> {
    return bcrypt.hash(token, 10);
  }

  private async revokeAllUserTokens(userId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { userId },
      data: { revoked: true },
    });
  }
}
