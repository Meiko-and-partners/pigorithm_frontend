import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TruncatedValue } from "./TruncatedValue";

const FIRMWARE = "pigorithm-gateway 2.0.0+build.20261221.a1b2c3d4e5f6-rpi5-arm64";

describe("TruncatedValue", () => {
  afterEach(cleanup);

  const button = () => screen.getByRole("button", { name: "Show full firmware version" });

  it("shows the value truncated, with the full value hidden until asked for", () => {
    render(<TruncatedValue value={FIRMWARE} label="firmware version" />);
    expect(screen.getByText(FIRMWARE).className).toContain("truncate");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(button().getAttribute("aria-expanded")).toBe("false");
  });

  it("toggles the full value on tap or click, and closes on a second tap", () => {
    render(<TruncatedValue value={FIRMWARE} label="firmware version" />);
    fireEvent.click(button());
    expect(screen.getByRole("tooltip").textContent).toBe(FIRMWARE);
    expect(button().getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(button());
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("closes on Escape and on a tap elsewhere", () => {
    render(<TruncatedValue value={FIRMWARE} label="firmware version" />);
    fireEvent.click(button());
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.click(button());
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows on mouse hover but ignores simulated touch hover", () => {
    const { container } = render(<TruncatedValue value={FIRMWARE} label="firmware version" />);
    const wrap = container.firstElementChild as HTMLElement;
    fireEvent.pointerEnter(wrap, { pointerType: "touch" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.pointerEnter(wrap, { pointerType: "mouse" });
    expect(screen.getByRole("tooltip").textContent).toBe(FIRMWARE);
    fireEvent.pointerLeave(wrap, { pointerType: "mouse" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
