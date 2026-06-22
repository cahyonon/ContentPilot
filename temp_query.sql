SELECT id, status, provider_latency_ms, updated_at FROM post_destinations ORDER BY updated_at DESC LIMIT 10;
SELECT id, event_type, metadata, created_at FROM publishing_timeline_events ORDER BY created_at DESC LIMIT 10;
