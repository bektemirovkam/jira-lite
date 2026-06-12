import { PasswordService } from '@/common/security/password.service';
import { PrismaService } from '@/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

export interface PublicUser {
  readonly id: string;
  readonly email: string;
}

export interface UserWithPassword extends PublicUser {
  readonly password: string;
}

@Injectable()
export class UserService {
  public constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
  ) {}

  public async create(createUserDto: CreateUserDto): Promise<PublicUser> {
    const passwordHash = await this.passwordService.hash(
      createUserDto.password,
    );

    return this.prisma.user.create({
      data: {
        email: createUserDto.email,
        password: passwordHash,
      },
      select: {
        id: true,
        email: true,
      },
    });
  }

  public findAll(): Promise<PublicUser[]> {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
      },
    });
  }

  public findOne(id: string): Promise<PublicUser | null> {
    return this.prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        email: true,
      },
    });
  }

  public findByEmailWithPassword(
    email: string,
  ): Promise<UserWithPassword | null> {
    return this.prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
        email: true,
        password: true,
      },
    });
  }

  public updatePassword(id: string, password: string): Promise<PublicUser> {
    return this.prisma.user.update({
      where: {
        id,
      },
      data: {
        password,
      },
      select: {
        id: true,
        email: true,
      },
    });
  }

  public remove(id: string): Promise<PublicUser> {
    return this.prisma.user.delete({
      where: {
        id,
      },
      select: {
        id: true,
        email: true,
      },
    });
  }
}
