"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Clock } from "lucide-react";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "09:30",
  "10:00",
  "11:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
];

interface CustomDateTimeInputProps {
  id?: string;
  label: string;
  value: string; // YYYY-MM-DDTHH:mm
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
}

function parseDateTime(value: string): {
  year: number;
  month: number;
  day: number;
  time: string;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/.exec(value);
  if (match) {
    return {
      year: Number(match[1]),
      month: Number(match[2]) - 1,
      day: Number(match[3]),
      time: match[4],
    };
  }
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth(),
    day: now.getDate(),
    time: "09:00",
  };
}

function buildIsoLocal(year: number, month: number, day: number, time: string): string {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}T${time}`;
}

export function CustomDateTimeInput({
  id,
  label,
  value,
  onChange,
  disabled = false,
}: CustomDateTimeInputProps) {
  const generatedId = useId();
  const triggerId = id ?? `datetime-${generatedId}`;

  const parsed = useMemo(() => parseDateTime(value), [value]);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed.year);
  const [viewMonth, setViewMonth] = useState(parsed.month);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const formattedDisplay = value
    ? `${parsed.day} ${MONTH_NAMES[parsed.month]} ${parsed.year} · ${parsed.time} WIB`
    : "Pilih tanggal & jam";

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  return (
    <div ref={rootRef} className="relative">
      <label
        htmlFor={triggerId}
        className="block text-sm font-medium text-charcoal-ink"
      >
        {label}
      </label>

      <button
        id={triggerId}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`mt-1.5 flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border bg-pure-white px-3.5 text-left text-sm tabular-nums text-charcoal-ink transition-[border-color,box-shadow] duration-150 ${
          open
            ? "border-cerulean-deep ring-3 ring-cerulean-sky/30"
            : "border-[#dcdfe4] hover:border-cerulean-sky"
        } disabled:cursor-not-allowed disabled:opacity-70`}
      >
        <span className="truncate font-medium">{formattedDisplay}</span>
        <Calendar
          className="h-4 w-4 shrink-0 text-cerulean-deep"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div className="absolute left-0 z-50 mt-1.5 w-[320px] max-w-[92vw] rounded-[14px] border border-[#dce6ec] bg-pure-white p-4 shadow-[0_16px_40px_rgba(45,110,142,0.16)]">
          {/* Month Header */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Bulan sebelumnya"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-sm text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-sm font-semibold text-charcoal-ink">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Bulan berikutnya"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-sm text-slate-body hover:bg-warm-alabaster hover:text-charcoal-ink"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-body">
            {DAY_HEADERS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="mt-1.5 grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <span key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const isSelected =
                value &&
                parsed.year === viewYear &&
                parsed.month === viewMonth &&
                parsed.day === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() =>
                    onChange(buildIsoLocal(viewYear, viewMonth, day, parsed.time))
                  }
                  className={`h-8 w-8 cursor-pointer rounded-full font-medium transition-colors ${
                    isSelected
                      ? "bg-cerulean-deep font-semibold text-pure-white"
                      : "text-charcoal-ink hover:bg-soft-mist/60"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Time Selector */}
          <div className="mt-4 border-t border-whisper-border pt-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-body">
              <Clock className="h-3.5 w-3.5 text-cerulean-deep" aria-hidden="true" />
              <span>Waktu (WIB)</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TIME_SLOTS.map((slot) => {
                const active = parsed.time === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      onChange(
                        buildIsoLocal(parsed.year, parsed.month, parsed.day, slot),
                      );
                      setOpen(false);
                    }}
                    className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${
                      active
                        ? "bg-vibrant-tangerine font-semibold text-pure-white"
                        : "bg-warm-alabaster text-charcoal-ink hover:bg-soft-mist/60"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
