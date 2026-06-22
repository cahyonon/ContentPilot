import { Injectable, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class AICommentService {
  constructor(private readonly prisma: PrismaService) {}

  async generateComments(
    userId: string,
    quantity: number,
    language: string,
    ctaMode: string
  ): Promise<string[]> {
    // 1. Fetch user's active plan
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
    if (!user) {
      throw new BadRequestException("User not found");
    }

    const planName = user.plan.name.toUpperCase();

    // 2. Validate plan limit (ADR-008 compliance)
    let maxComments = 0;
    if (planName === "CREATOR") {
      maxComments = 1;
    } else if (planName === "PRO") {
      maxComments = 3;
    } else if (planName === "AGENCY") {
      maxComments = 5;
    } else {
      // FREE plan
      throw new BadRequestException("AI first comment generation is not supported on the FREE plan.");
    }

    if (quantity > maxComments) {
      throw new BadRequestException(
        `AI comments quantity limit exceeded. Your plan (${user.plan.name}) allows a maximum of ${maxComments} comment(s) per post.`
      );
    }

    // 3. Generate mock comments
    const comments: string[] = [];
    const isIndo = language.toLowerCase() === "indonesia" || language.toLowerCase() === "id" || language.toLowerCase() === "indonesian";

    for (let i = 1; i <= quantity; i++) {
      if (isIndo) {
        if (ctaMode === "engagement") {
          comments.push(`Bagaimana menurut kalian tentang tips ini? Tulis pendapat kalian di bawah! 👇`);
        } else if (ctaMode === "sales") {
          comments.push(`Produk ini sangat direkomendasikan! Cek link di bio untuk mendapatkan diskon khusus! 🛍️`);
        } else {
          comments.push(`Informasi yang sangat berguna! Bagikan ke teman Anda yang membutuhkannya! 🚀`);
        }
      } else {
        if (ctaMode === "engagement") {
          comments.push(`What are your thoughts on this? Drop a comment below! 👇`);
        } else if (ctaMode === "sales") {
          comments.push(`Grab yours now! Check the link in our bio for special launch day pricing! 🛍️`);
        } else {
          comments.push(`Incredibly helpful! Share this post with someone who needs to see it! 🚀`);
        }
      }
    }

    return comments;
  }
}
