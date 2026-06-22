import { Injectable, NotFoundException } from "@nestjs/common";
import { PlanRepository } from "./plan.repository";
import { UserRepository } from "../user/user.repository";

@Injectable()
export class PlanService {
  constructor(
    private readonly planRepository: PlanRepository,
    private readonly userRepository: UserRepository
  ) {}

  private getAiAccessLevel(planName: string): string {
    const name = planName.toUpperCase();
    if (name.includes("FREE")) return "LIMITED";
    if (name.includes("CREATOR")) return "STANDARD";
    if (name.includes("PRO")) return "ADVANCED";
    if (name.includes("AGENCY")) return "UNLIMITED";
    return "LIMITED";
  }

  async getPlans() {
    const plans = await this.planRepository.findAll();
    return plans.map((p) => ({
      ...p,
      aiAccess: this.getAiAccessLevel(p.name),
    }));
  }

  async getCurrentPlan(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    const plan = await this.planRepository.findById(user.planId);
    if (!plan) {
      throw new NotFoundException("Active plan not found");
    }

    return {
      ...plan,
      aiAccess: this.getAiAccessLevel(plan.name),
    };
  }
}
