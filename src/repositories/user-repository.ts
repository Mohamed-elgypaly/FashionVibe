import { User } from '../models/user';

export interface CreateUserInput {
  email: string;
  password: string;
  fullName?: string;
  role?: 'user' | 'admin';
}

export class UserRepository {
  async findById(id: string) {
    return User.findById(id).exec();
  }

  async findByEmail(email: string) {
    return User.findOne({ email }).exec();
  }

  async create(userData: CreateUserInput) {
    const user = new User(userData);
    return user.save();
  }

  async update(id: string, updateData: Partial<CreateUserInput>) {
    return User.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }

  async delete(id: string) {
    return User.findByIdAndDelete(id).exec();
  }
}
