import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { UserRepository } from "./user.repository";

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async getProfile(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    
    // Omit sensitive data like passwordHash
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  async updateProfile(userId: string, data: { fullName?: string; email?: string }) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    if (data.email && data.email.toLowerCase() !== user.email.toLowerCase()) {
      const existingUser = await this.userRepository.findByEmail(data.email.toLowerCase());
      if (existingUser) {
        throw new ConflictException("Email is already registered by another account");
      }
    }

    const updatePayload: any = {};
    if (data.fullName !== undefined) updatePayload.fullName = data.fullName;
    if (data.email !== undefined) updatePayload.email = data.email.toLowerCase();

    const updatedUser = await this.userRepository.update(userId, updatePayload);
    const { passwordHash, ...safeUser } = updatedUser;
    return safeUser;
  }
}
