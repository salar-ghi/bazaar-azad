import { describe, expect, test } from "bun:test";
import { resolveApiOrigin, toImageSrc } from "./base64";

describe("resolveApiOrigin & same-origin /api proxy support", () => {
  test("resolves relative VITE_API_BASE_URL=/api to empty origin instead of localhost:5000", () => {
    expect(resolveApiOrigin("/api")).toBe("");
    expect(resolveApiOrigin("/api/")).toBe("");
    expect(resolveApiOrigin("  /api  ")).toBe("");
  });

  test("resolves full URL VITE_API_BASE_URL to its origin and falls back when unset", () => {
    expect(resolveApiOrigin("https://api.bazarazad.shop/api")).toBe(
      "https://api.bazarazad.shop",
    );
    expect(resolveApiOrigin("https://localhost:5000/api")).toBe(
      "https://localhost:5000",
    );
    expect(resolveApiOrigin("")).toBe("https://localhost:5000");
    expect(resolveApiOrigin(undefined)).toBe("https://localhost:5000");
  });

  test("keeps local public assets intact and resolves backend relative paths", () => {
    expect(toImageSrc("/placeholder.svg")).toBe("/placeholder.svg");
    expect(toImageSrc("/assets/logo.png")).toBe("/assets/logo.png");
    expect(toImageSrc("https://cdn.example.com/a.webp")).toBe(
      "https://cdn.example.com/a.webp",
    );
  });
});
