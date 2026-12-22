"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./Icon";

/**
 * A value cut off with an ellipsis, plus an info button that reveals it in
 * full while a mouse hovers it, and toggles it on click, tap or Enter. Taps
 * elsewhere and Escape close it.
 */
export function TruncatedValue({ value, label }: { value: string; label: string }) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;
  const ref = useRef<HTMLSpanElement>(null);
  const popId = useId();

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setHovered(false);
      setPinned(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span
      ref={ref}
      className="truncval"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
    >
      <span className="mono truncate font-semibold">{value}</span>
      <button
        type="button"
        className="truncinfo"
        aria-label={`Show full ${label}`}
        aria-expanded={open}
        aria-controls={popId}
        onClick={() => setPinned((p) => !p)}
      >
        <Icon name="info" />
      </button>
      {open && (
        <span id={popId} role="tooltip" className="truncpop mono">
          {value}
        </span>
      )}
    </span>
  );
}
