"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export interface PillSelectOption<T extends string = string> {
  value: T;
  label: string;
  dotClassName: string;
  triggerClassName: string;
}

interface CustomStatusSelectProps<T extends string = string> {
  ariaLabel: string;
  value: T;
  options: Array<PillSelectOption<T>>;
  onChange: (value: T) => void;
  disabled?: boolean;
}

export function CustomStatusSelect<T extends string = string>({
  ariaLabel,
  value,
  options,
  onChange,
  disabled = false,
}: CustomStatusSelectProps<T>) {
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    minWidth: number;
    openUpward: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const selected =
    options.find((opt) => opt.value === value) ?? options[0] ?? null;

  function computeMenuPosition() {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return null;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = options.length * 36 + 16;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight && rect.top > spaceBelow;
    const minWidth = Math.max(148, Math.round(rect.width));
    const maxLeft = Math.max(8, window.innerWidth - minWidth - 8);
    const left = Math.min(Math.max(8, rect.left), maxLeft);
    const top = openUpward ? rect.top - 6 : rect.bottom + 6;
    return { top, left, minWidth, openUpward };
  }

  useEffect(() => {
    if (!open) return;

    function handleOutsideMouseDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    function handleReposition() {
      const pos = computeMenuPosition();
      if (pos) setMenuPos(pos);
    }

    document.addEventListener("mousedown", handleOutsideMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    return () => {
      document.removeEventListener("mousedown", handleOutsideMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, options.length]);

  function handleToggle() {
    if (disabled) return;
    if (open) {
      setOpen(false);
      return;
    }
    const pos = computeMenuPosition();
    setMenuPos(pos);
    const idx = options.findIndex((o) => o.value === value);
    setHighlightedIndex(idx >= 0 ? idx : 0);
    setOpen(true);
  }

  function handleTriggerKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        handleToggle();
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        handleToggle();
      } else {
        setHighlightedIndex(
          (prev) => (prev - 1 + options.length) % options.length,
        );
      }
    } else if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      const target = options[highlightedIndex];
      if (target) {
        onChange(target.value);
      }
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  function handlePick(val: T) {
    onChange(val);
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={handleToggle}
        onKeyDown={handleTriggerKeyDown}
        className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border pl-2.5 pr-2.5 text-xs font-semibold transition-[border-color,box-shadow,opacity] duration-150 focus:outline-none focus-visible:ring-3 focus-visible:ring-cerulean-sky/35 disabled:cursor-wait disabled:opacity-60 ${
          selected?.triggerClassName ?? ""
        } ${open ? "ring-3 ring-cerulean-sky/30" : ""}`}
      >
        {selected ? (
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${selected.dotClassName}`}
          />
        ) : null}
        <span>{selected?.label ?? value}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-75 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>

      {open && menuPos && typeof document !== "undefined"
        ? createPortal(
            <ul
              ref={menuRef}
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              style={{
                position: "fixed",
                top: menuPos.top,
                left: menuPos.left,
                minWidth: menuPos.minWidth,
                transform: menuPos.openUpward ? "translateY(-100%)" : undefined,
              }}
              className="z-[9999] overflow-hidden rounded-[12px] border border-[#dce6ec] bg-pure-white p-1.5 shadow-[0_14px_34px_rgba(45,110,142,0.18)]"
            >
              {options.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handlePick(opt.value)}
                    className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-[8px] px-2.5 py-2 text-xs transition-colors duration-100 ${
                      isSelected
                        ? "bg-[#e7f4fa] font-semibold text-cerulean-deep"
                        : isHighlighted
                          ? "bg-warm-alabaster font-medium text-charcoal-ink"
                          : "font-medium text-charcoal-ink hover:bg-warm-alabaster"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${opt.dotClassName}`}
                      />
                      <span>{opt.label}</span>
                    </span>
                    {isSelected ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-cerulean-deep"
                        strokeWidth={2.25}
                        aria-hidden="true"
                      />
                    ) : null}
                  </li>
                );
              })}
            </ul>,
            document.body,
          )
        : null}
    </>
  );
}

interface CustomCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  tone?: "cerulean" | "tangerine";
  disabled?: boolean;
  className?: string;
}

export function CustomCheckbox({
  id,
  checked,
  onChange,
  tone = "cerulean",
  disabled = false,
  className = "",
}: CustomCheckboxProps) {
  const checkedCls =
    tone === "tangerine"
      ? "border-vibrant-tangerine bg-vibrant-tangerine text-pure-white"
      : "border-cerulean-deep bg-cerulean-deep text-pure-white";

  return (
    <span className={`relative inline-flex shrink-0 items-center ${className}`}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`grid h-[18px] w-[18px] place-items-center rounded-[5px] border transition-[background-color,border-color,box-shadow] duration-150 peer-focus-visible:ring-3 peer-focus-visible:ring-cerulean-sky/35 peer-disabled:opacity-50 ${
          checked
            ? checkedCls
            : "border-[#cfd5dd] bg-pure-white text-transparent hover:border-cerulean-sky"
        }`}
      >
        <Check className="h-3 w-3" strokeWidth={2.75} />
      </span>
    </span>
  );
}

interface CustomSwitchProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function CustomSwitch({
  id,
  checked,
  onChange,
  disabled = false,
}: CustomSwitchProps) {
  return (
    <span className="relative inline-flex shrink-0 items-center">
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-150 peer-focus-visible:ring-3 peer-focus-visible:ring-cerulean-sky/35 peer-disabled:opacity-50 ${
          checked ? "bg-cerulean-deep" : "bg-[#d5dae1]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-pure-white shadow-xs transition-transform duration-150 ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </span>
  );
}

interface CustomRadioDotProps {
  id?: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  className?: string;
}

export function CustomRadioDot({
  id,
  name,
  value,
  checked,
  onChange,
  disabled = false,
  className = "",
}: CustomRadioDotProps) {
  return (
    <span className={`relative inline-flex shrink-0 items-center ${className}`}>
      <input
        id={id}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`grid h-[18px] w-[18px] place-items-center rounded-full border transition-[border-color,box-shadow] duration-150 peer-focus-visible:ring-3 peer-focus-visible:ring-cerulean-sky/35 ${
          checked
            ? "border-cerulean-deep bg-pure-white"
            : "border-[#c7ced7] bg-pure-white hover:border-cerulean-sky"
        }`}
      >
        <span
          className={`h-2.5 w-2.5 rounded-full bg-cerulean-deep transition-transform duration-150 ${
            checked ? "scale-100" : "scale-0"
          }`}
        />
      </span>
    </span>
  );
}
