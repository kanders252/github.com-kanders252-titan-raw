import { describe, expect, it, vi } from "vitest";

vi.mock("next-auth/middleware", () => ({ withAuth: () => () => undefined }));
vi.mock("next/server", () => ({ NextResponse: { next: () => undefined } }));
const { requiresAuth } = await import("@/middleware");

describe("requiresAuth", () => {
  it.each(["/daily", "/plans/new", "/plans/abc123", "/plans/template-detox-3/"])("protects %s", (p) => {
    expect(requiresAuth(p)).toBe(true);
  });
  it.each(["/", "/plans", "/plans/", "/recipes", "/recipes/abc", "/login"])("leaves %s public", (p) => {
    expect(requiresAuth(p)).toBe(false);
  });
});
