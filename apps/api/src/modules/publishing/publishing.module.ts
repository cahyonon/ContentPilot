import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../database/database.module";
import { FacebookProvider } from "./providers/facebook.provider";
import { InstagramProvider } from "./providers/instagram.provider";
import { YoutubeProvider } from "./providers/youtube.provider";
import { TikTokProvider } from "./providers/tiktok.provider";
import { XProvider } from "./providers/x.provider";
import { ProviderRegistryService } from "./services/provider-registry.service";
import { PublisherService } from "./services/publisher.service";
import { ProviderCircuitBreakerService } from "./services/provider-circuit-breaker.service";
import { ProviderHealthService } from "./services/provider-health.service";
import { PublishingService } from "./publishing.service";
import { ProviderMetricsService } from "./services/provider-metrics.service";

@Module({
  imports: [DatabaseModule],
  providers: [
    FacebookProvider,
    InstagramProvider,
    YoutubeProvider,
    TikTokProvider,
    XProvider,
    ProviderRegistryService,
    ProviderCircuitBreakerService,
    PublisherService,
    ProviderHealthService,
    PublishingService,
    ProviderMetricsService,
  ],
  exports: [
    ProviderRegistryService,
    ProviderCircuitBreakerService,
    PublisherService,
    ProviderHealthService,
    PublishingService,
    ProviderMetricsService,
  ],
})
export class PublishingModule {}
