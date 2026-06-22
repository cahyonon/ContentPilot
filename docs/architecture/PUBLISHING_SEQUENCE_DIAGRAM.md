# Publishing Sequence Diagram

This document contains a sequence diagram illustrating the lifecycle of a post-publishing job from worker pick-up to audit-log generation.

```mermaid
sequenceDiagram
  autonumber
  participant Worker as Queue Worker
  participant PubSvc as PublisherService
  participant DB as Prisma / PostgreSQL
  participant Registry as ProviderRegistryService
  participant Adapter as ProviderAdapter

  Worker->>PubSvc: publishDestination(destinationId, jobVersion)
  
  activate PubSvc
  PubSvc->>DB: updateMany(where: QUEUED/PENDING, data: PUBLISHING)
  Note over PubSvc, DB: Atomic status check serves as concurrency lock

  alt Lock acquired (count == 1)
    PubSvc->>DB: Create AuditLog (POST_PUBLISH_STARTED)
    PubSvc->>DB: Load Post & SocialAccount
    PubSvc->>Registry: get(platform)
    Registry-->>PubSvc: Adapter Instance

    PubSvc->>Adapter: validateAccount(account)
    Adapter-->>PubSvc: isValid (true)

    PubSvc->>Adapter: publish(PublishRequest)
    Note over Adapter: Failure simulator (rate limits, networks) runs
    Adapter-->>PubSvc: PublishResult (success/fail)

    alt Success
      PubSvc->>DB: update PostDestination (status = PUBLISHED)
      PubSvc->>DB: Create AuditLog (POST_PUBLISH_SUCCESS)
    else Failure
      PubSvc->>DB: update PostDestination (status = FAILED)
      PubSvc->>DB: Create AuditLog (POST_PUBLISH_FAILED)
    end
  else Already Processing (count == 0)
    PubSvc-->>Worker: Return cached status (skip execution)
  end
  
  deactivate PubSvc
```
