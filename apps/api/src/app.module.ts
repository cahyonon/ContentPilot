import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { ConfigModule } from "./config/config.module";
import { DatabaseModule } from "./database/database.module";
import { HealthModule } from "./health/health.module";
import { SharedModule } from "./modules/shared/shared.module";
import { AuthModule } from "./modules/auth/auth.module";
import { UserModule } from "./modules/user/user.module";
import { PlanModule } from "./modules/plan/plan.module";
import { SettingsModule } from "./modules/settings/settings.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";
import { SocialModule } from "./modules/social/social.module";
import { GalleryModule } from "./modules/gallery/gallery.module";
import { PostModule } from "./modules/post/post.module";
import { QueueModule } from "./modules/queue/queue.module";
import { PublishingModule } from "./modules/publishing/publishing.module";
import { PaymentModule } from "./modules/payment/payment.module";
import { AdminModule } from "./modules/admin/admin.module";
import { RequestIdMiddleware } from "./common/middleware/request-id.middleware";

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    HealthModule,
    SharedModule,
    AuthModule,
    UserModule,
    PlanModule,
    SettingsModule,
    DashboardModule,
    SocialModule,
    GalleryModule,
    PostModule,
    QueueModule,
    PublishingModule,
    PaymentModule,
    AdminModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes("*");
  }
}
