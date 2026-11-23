# Responsive home banner contract

The storefront requests `GET /api/Home/Index?device=desktop` at widths of 768px and above, and `?device=mobile` below 768px. Each device has its own cache; resizing selects/refetches the correct data. Servers may either return the matching device records or return paired artworks for client selection.

## Verified admin contract: store-panel

The public source at https://github.com/salar-ghi/store-panel already implements two required upload fields in `src/components/banners/BannerForm.tsx`:

- `imageUrl`: desktop artwork (Base64 on create/update).
- `mobileImageUrl`: mobile artwork (Base64 on create/update).
- `name`: campaign name; `altText`: optional accessible image label.
- `link`: shared destination (the current admin validates an absolute URL).

Both artworks are included in a single request via `POST /api/Banner/banner` for creation or `PUT /api/Banner/{id}` for updates. No separate admin implementation is needed for paired fields. The storefront now explicitly accepts this model, including `name` as a label fallback. `Home/Index` must preserve `mobileImageUrl` alongside `imageUrl` in each returned banner. The numeric admin `size` describes layout (Small/Medium/Large/FullWidth/Custom), not the viewer's device; it must not be interpreted as a desktop/mobile tag.

Repository inspection confirms the form and request payload, not a successful hosted upload or server persistence. This chat has not changed the external repository or saved admin records.

## Additional supported response: explicit desktop/mobile fields

Keep the existing home response (`heroBanners`, `promoBanners`, `categories`, `productCarousels`). Each banner accepts:

```json
{
  "id": 42,
  "title": "عطر و ادکلن",
  "altText": "مجموعه عطر و ادکلن",
  "link": "/category/perfume",
  "desktopImageUrl": "https://your-media-host.example/perfume-desktop.webp",
  "mobileImageUrl": "https://your-media-host.example/perfume-mobile.webp"
}
```

URLs above illustrate the contract, not configured production media. Raw Base64 is also supported using `desktopImageBase64`, `desktopMimeType`, `mobileImageBase64`, and `mobileMimeType`. Alternatively use nested `desktopImage` / `mobileImage` objects containing `imageUrl` or `imageBase64` and `mimeType`.

Only the artwork is displayed; title and altText are accessibility metadata, not overlaid captions. The whole artwork links to `link`. Relative app paths and HTTP(S) destinations are supported. Banners without an image or usable link are omitted. Images retain their original proportions and are never cropped.

## Alternative response: separate device-tagged records

Use `imageUrl` or `imageBase64` with `device: "desktop"` or `device: "mobile"`. The aliases `deviceType`, `tag`, or `tags: ["mobile"]` are also supported. An untagged legacy `imageUrl` / `imageBase64` remains shared on both devices. A desktop-only record is never substituted for a mobile record.

## Live integration verification — pending hosted admin access

There is no admin panel hosted in this storefront repository. To verify persistence end-to-end, the running admin and API must be available with an authorized session; a source repository alone does not establish that the server stores both fields. Suggested artwork ratios are 4:1 desktop and 2:1 mobile; the storefront preserves the uploaded proportions, including square/portrait mobile artwork supported by store-panel.