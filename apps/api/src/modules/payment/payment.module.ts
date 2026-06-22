import { Module, Global } from "@nestjs/common";
import { PaymentService } from "./payment.service";
import { PaymentController } from "./payment.controller";
import { SubscriptionGuard } from "./subscription.guard";
import { MidtransProvider } from "./providers/midtrans.provider";
import { XenditProvider } from "./providers/xendit.provider";
import { PaddleProvider } from "./providers/paddle.provider";
import { LemonSqueezyProvider } from "./providers/lemonsqueezy.provider";
import { DatabaseModule } from "../../database/database.module";
import { QueueModule } from "../queue/queue.module";
import { InvoiceNumberGeneratorService } from "./invoice-number-generator.service";
import { CountryLockService } from "./country-lock.service";
import { SubscriptionLifecycleService } from "./subscription-lifecycle.service";
import { SubscriptionTransitionWorker } from "./subscription-transition.worker";

@Global()
@Module({
  imports: [DatabaseModule, QueueModule],
  controllers: [PaymentController],
  providers: [
    PaymentService,
    SubscriptionGuard,
    MidtransProvider,
    XenditProvider,
    PaddleProvider,
    LemonSqueezyProvider,
    InvoiceNumberGeneratorService,
    CountryLockService,
    SubscriptionLifecycleService,
    SubscriptionTransitionWorker,
  ],
  exports: [
    PaymentService,
    SubscriptionGuard,
    InvoiceNumberGeneratorService,
    CountryLockService,
    SubscriptionLifecycleService,
    SubscriptionTransitionWorker,
  ],
})
export class PaymentModule {}
