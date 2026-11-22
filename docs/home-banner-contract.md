# Responsive home banner contract

The storefront requests `GET /api/Home/Index?device=desktop` at widths of 768px and above, and `?device=mobile` below 768px. Each device has its own cache; resizing selects/refetches the correct data. Servers may either return the matching device records or return paired artworks for client selection.

## Preferred response: one banner campaign, two artworks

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

## Admin upload integration — pending external admin source/API

There is no admin panel or banner-write endpoint in this repository. The external ASP.NET admin should expose two image inputs in a single banner form: desktop artwork and mobile artwork, plus a shared destination link and accessibility title. Save both artworks under the same campaign ID and return the preferred response above from Home/Index. Suggested artwork ratios are 4:1 desktop and 2:1 mobile; the storefront preserves other ratios as well.

The upload endpoint, authentication/authorization contract, storage, validation limits, and admin source must be supplied before implementing paired saves. No write endpoint has been invented or called, and no uploads are represented as saved.