import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { hash } from 'bcryptjs';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async register(dto: CreateUserDto) {
    const email = dto.email.toLowerCase();

    // Stop if this email is already used
    const existing = await this.userModel.findOne({ email });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    // Scramble the password, then save
    const password = await hash(dto.password, 10);
    const user = await this.userModel.create({ name: dto.name, email, password });

    // Send back the user without the password
    return { id: user._id.toString(), name: user.name, email: user.email };
  }
}