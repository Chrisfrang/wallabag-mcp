import { describe, expect, it } from "vitest";
import { isAuthorized, presentedToken } from "../src/mcp-auth.js";

const TOKEN = "a-long-random-client-token-123";

describe("presentedToken", () => {
  it("reads a bearer token", () => {
    expect(presentedToken({ authorization: `Bearer ${TOKEN}` })).toBe(TOKEN);
    expect(presentedToken({ authorization: `bearer   ${TOKEN}  ` })).toBe(TOKEN);
  });

  it("reads x-api-key", () => {
    expect(presentedToken({ "x-api-key": TOKEN })).toBe(TOKEN);
  });

  it("returns undefined when nothing usable is sent", () => {
    expect(presentedToken({})).toBeUndefined();
    expect(presentedToken({ authorization: "Basic abc" })).toBeUndefined();
    expect(presentedToken({ "x-api-key": "   " })).toBeUndefined();
  });
});

describe("isAuthorized", () => {
  it("allows everything when no token is configured", () => {
    expect(isAuthorized({}, undefined)).toBe(true);
  });

  it("accepts the right token in either header", () => {
    expect(isAuthorized({ authorization: `Bearer ${TOKEN}` }, TOKEN)).toBe(true);
    expect(isAuthorized({ "x-api-key": TOKEN }, TOKEN)).toBe(true);
  });

  it("rejects a missing, wrong, or prefix-only token", () => {
    expect(isAuthorized({}, TOKEN)).toBe(false);
    expect(isAuthorized({ authorization: "Bearer wrong-token-value-000" }, TOKEN)).toBe(false);
    expect(isAuthorized({ authorization: `Bearer ${TOKEN.slice(0, 10)}` }, TOKEN)).toBe(false);
  });
});
