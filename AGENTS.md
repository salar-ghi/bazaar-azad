# Project conventions
- Migrate legacy branded browser-storage keys before persisted stores initialize; renaming must preserve saved accounts and basket ownership.
- Shared SEO owns per-route canonicals; keep static brand metadata as crawler fallback and use the current public domain for sitemap and structured-data URLs.
- Home banners use shared device-aware normalization and safe links; request and cache artwork by the 768px breakpoint so mobile never initially fetches desktop-only banners. Paired fields take precedence over legacy artwork; device-tagged records never cross devices.