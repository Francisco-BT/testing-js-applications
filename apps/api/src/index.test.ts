import { describe, expect, it } from "vitest";
import { app } from "./index.js";

describe("api smoke", () => {
  it("exports an express app", () => {
    expect(typeof app.get).toBe("function");
    expect(typeof app.use).toBe("function");
  });
});
