"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

interface CustomSelectProps<T extends string = string> {
  id?: string;
  label?: string;
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function CustomSelect<T extends string = string>({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = "Pilih opsi",
  disabled = false,
  className = "",
}: CustomSelectProps<T>) {
  const generatedId = useId();
  const triggerId = id ?? `select-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;

  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === value),
    ),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedOption = options.find((o) => o.value === value) ?? null;

  function computeOpenUpward(): boolean {
    if (!triggerRef.current || typeof window === "undefined") return false;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    return spaceBelow < 270 && spaceAbove > spaceBelow;
  }

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    function handleViewportUpdate() {
      setOpenUpward(computeOpenUpward());
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleViewportUpdate, true);
    window.addEventListener("resize", handleViewportUpdate);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleViewportUpdate, true);
      window.removeEventListener("resize", handleViewportUpdate);
    };
  }, [open]);

  function handleToggle() {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setOpenUpward(computeOpenUpward());
        const idx = options.findIndex((o) => o.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
      }
      return next;
    });
  }

  function handleTriggerKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpenUpward(computeOpenUpward());
        setOpen(true);
        const idx = options.findIndex((o) => o.value === value);
        setHighlightedIndex(idx >= 0 ? idx : 0);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpenUpward(computeOpenUpward());
        setOpen(true);
        const idx = options.findIndex((o) => o.value === value);
        setHighlightedIndex(idx >= 0 ? idx : options.length - 1);
      } else {
        setHighlightedIndex(
          (prev) => (prev - 1 + options.length) % options.length,
        );
      }
    } else if (e.key === "Enter" || e.key === " ") {
      if (open && options[highlightedIndex]) {
        e.preventDefault();
        onChange(options[highlightedIndex].value);
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
  }

  function handleSelect(optionValue: T) {
    onChange(optionValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      {label ? (
        <label
          htmlFor={triggerId}
          className="block text-sm font-medium text-charcoal-ink"
        >
          {label}
        </label>
      ) : null}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={handleToggle}
        onKeyDown={handleTriggerKeyDown}
        className={`${label ? "mt-1.5" : ""} flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border bg-pure-white px-3.5 text-left text-sm text-charcoal-ink transition-[border-color,box-shadow,background-color] duration-150 ${
          open
            ? "border-cerulean-deep ring-3 ring-cerulean-sky/30"
            : "border-[#dcdfe4] hover:border-cerulean-sky"
        } disabled:cursor-not-allowed disabled:bg-warm-alabaster disabled:opacity-70`}
      >
        <span className="truncate font-medium">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-body transition-transform duration-150 ${
            open ? "rotate-180 text-cerulean-deep" : ""
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={label ?? placeholder}
          className={`absolute left-0 z-50 max-h-64 min-w-full w-max max-w-[min(360px,calc(100vw-2rem))] overflow-auto rounded-[12px] border border-[#dce6ec] bg-pure-white p-1.5 shadow-[0_14px_34px_rgba(45,110,142,0.16)] ${
            openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => handleSelect(option.value)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-sm transition-colors duration-100 ${
                  isSelected
                    ? "bg-[#e7f4fa] font-semibold text-cerulean-deep"
                    : isHighlighted
                      ? "bg-warm-alabaster text-charcoal-ink"
                      : "text-charcoal-ink hover:bg-warm-alabaster"
                }`}
              >
                <div className="min-w-0">
                  <span className="block truncate">{option.label}</span>
                  {option.description ? (
                    <span className="block truncate text-xs font-normal text-slate-body">
                      {option.description}
                    </span>
                  ) : null}
                </div>
                {isSelected ? (
                  <Check
                    className="h-4 w-4 shrink-0 text-cerulean-deep"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
