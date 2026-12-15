"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

interface DialogProps {
  title: string;
  /** Omit to make the dialog closable only through its own buttons. */
  onClose?: () => void;
  children: ReactNode;
}

/** Modal dialog: focuses itself on open, closes on Escape or a backdrop click when `onClose` is set, and returns focus on close. */
export function Dialog({ title, onClose, children }: DialogProps) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const first = panel.current?.querySelector<HTMLElement>(
      "input, button:not([disabled]), textarea, [tabindex]:not([tabindex='-1'])",
    );
    (first ?? panel.current)?.focus();
    return () => previous?.focus();
  }, []);

  return (
    <div
      className="dialogscrim"
      onMouseDown={(e) => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        className="dialog card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "Escape" && onClose) {
            e.stopPropagation();
            onClose();
          }
        }}
      >
        <h2 className="cardtitle mb-3" id={titleId}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
