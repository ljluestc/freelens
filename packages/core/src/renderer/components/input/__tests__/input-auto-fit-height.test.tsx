/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Input } from "../input";

const lineHeight = 20;

describe("<Input multiLine /> height", () => {
  let wrappedLines: number;

  beforeEach(() => {
    wrappedLines = 1;

    const getComputedStyle = window.getComputedStyle.bind(window);

    vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
      const style = getComputedStyle(element, pseudo);

      if (element instanceof HTMLTextAreaElement) {
        return { ...style, lineHeight: `${lineHeight}px`, paddingTop: "0px", paddingBottom: "0px" };
      }

      return style;
    });

    // jsdom does no layout: report the height the wrapped content would have.
    vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockImplementation(() => wrappedLines * lineHeight);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const heightOf = (container: HTMLElement) => container.querySelector("textarea")!.style.height;

  it("grows for a long value that wraps without any newline", () => {
    wrappedLines = 3;

    const { container } = render(<Input multiLine maxRows={5} value={"1".repeat(80)} onChange={() => {}} />);

    expect(heightOf(container)).toBe(`${3 * lineHeight}px`);
  });

  it("stops growing at maxRows", () => {
    wrappedLines = 8;

    const { container } = render(<Input multiLine maxRows={5} value={"1".repeat(300)} onChange={() => {}} />);

    expect(heightOf(container)).toBe(`${5 * lineHeight}px`);
  });

  it("keeps counting newlines", () => {
    const { container } = render(<Input multiLine maxRows={5} value={"a\nb\nc\nd"} onChange={() => {}} />);

    expect(heightOf(container)).toBe(`${4 * lineHeight}px`);
  });

  it("shrinks again when the value gets shorter", () => {
    wrappedLines = 3;

    const { container, rerender } = render(<Input multiLine value={"1".repeat(80)} onChange={() => {}} />);

    wrappedLines = 1;
    rerender(<Input multiLine value="1" onChange={() => {}} />);

    expect(heightOf(container)).toBe(`${lineHeight}px`);
  });
});
