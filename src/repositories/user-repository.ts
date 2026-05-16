import { User } from '@/models/user';

export class UserRepository {
  async findById(id: string) {
    return User.findById(id).exec();
  }

  async findByEmail(email: string) {
    return User.findOne({ email }).exec();
  }

  async create(userData: any) {
    const user = new User(userData);
    return user.save();
  }

  async update(id: string, updateData: any) {
    return User.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }

  async delete(id: string) {
    return User.findByIdAndDelete(id).exec();
  }
}
