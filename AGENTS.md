# Project conventions
- Migrate legacy branded browser-storage keys before persisted stores initialize; renaming must preserve saved accounts and basket ownership.
<<<<<<< HEAD
- Shared SEO owns per-route canonicals; keep static brand metadata as crawler fallback and use the current public domain for sitemap and structured-data URLs.
- Home banners use shared device-aware normalization and safe links; request and cache artwork by the 768px breakpoint so mobile never initially fetches desktop-only banners. Accept store-panel's imageUrl (desktop), mobileImageUrl (mobile), and name (label) alongside explicit paired fields; numeric size is layout, not device. Paired fields take precedence over legacy artwork; device-tagged records never cross devices.
=======
- Shared SEO owns per-route canonicals; keep static brand metadata as crawler fallback and use the current public domain for sitemap and structured-data URLs.
>>>>>>> parent of aff7693 (Changes)
