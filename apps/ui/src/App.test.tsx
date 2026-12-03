import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("ui smoke", () => {
  it("renders the app title", () => {
    render(<App />);
    expect(screen.getByText("testing-js-applications")).toBeTruthy();
  });
});
