# Provider Adapter Pattern Design

This document describes the design decisions behind the Provider Adapter pattern used to abstract social network APIs (Facebook, Instagram, TikTok, YouTube, X).

## 🧩 Architectural Design

To support multiple social platforms with varying capabilities and endpoint syntax, ContentPilot employs a clean **Adapter and Registry Pattern**.

```mermaid
classDiagram
  class ProviderAdapter {
    <<interface>>
    +getPlatform() SocialPlatform
    +getCapabilities() ProviderCapability
    +validateAccount(account) Promise~boolean~
    +publish(request) Promise~PublishResult~
    +deletePost(platformPostId) Promise~void~
    +refreshToken(account) Promise~void~
    +healthCheck() Promise~boolean~
  }
  
  class ProviderRegistryService {
    -adapters Map
    +register(adapter) void
    +get(platform) ProviderAdapter
    +health(platform) Promise~boolean~
    +capabilities(platform) ProviderCapability
  }

  class FacebookProvider {
    +publish()
  }
  class InstagramProvider {
    +publish()
  }
  class TikTokProvider {
    +publish()
  }
  class YoutubeProvider {
    +publish()
  }
  class XProvider {
    +publish()
  }

  ProviderAdapter <|.. FacebookProvider
  ProviderAdapter <|.. InstagramProvider
  ProviderAdapter <|.. TikTokProvider
  ProviderAdapter <|.. YoutubeProvider
  ProviderAdapter <|.. XProvider
  ProviderRegistryService o-- ProviderAdapter : maintains
```

## 🔄 Dependency Injection & Dynamic Resolution

* Instead of using runtime `switch(platform)` branching statements inside services, the `PublisherService` calls the `ProviderRegistryService` to resolve the corresponding adapter instance:
  ```typescript
  const adapter = this.registry.get(destination.platform);
  ```
* All adapters implement `ProviderAdapter` and register themselves inside the `ProviderRegistryService` via the NestJS lifecycle hook `onModuleInit()`. This ensures compile-time safety and a clean plugin architecture.
