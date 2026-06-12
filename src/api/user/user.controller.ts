import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { PublicUser, UserService } from './user.service';

@Controller('user')
export class UserController {
  public constructor(private readonly userService: UserService) {}

  @Post()
  public create(@Body() createUserDto: CreateUserDto): Promise<PublicUser> {
    return this.userService.create(createUserDto);
  }

  @Get()
  public findAll(): Promise<PublicUser[]> {
    return this.userService.findAll();
  }

  @Get(':id')
  public findOne(@Param('id') id: string): Promise<PublicUser | null> {
    return this.userService.findOne(id);
  }

  @Delete(':id')
  public remove(@Param('id') id: string): Promise<PublicUser> {
    return this.userService.remove(id);
  }
}
