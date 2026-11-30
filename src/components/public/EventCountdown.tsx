"use client";

import { useEffect, useState } from "react";

interface EventCountdownProps {
  targetIso: string;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  passed: boolean;
}

function computeRemaining(targetIso: string): TimeParts {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, passed: true };
  }
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  return { days, hours, minutes, passed: false };
}

export function EventCountdown({ targetIso }: EventCountdownProps) {
  const [remaining, setRemaining] = useState<TimeParts | null>(null);

  useEffect(() => {
    setRemaining(computeRemaining(targetIso));
    const timer = window.setInterval(() => {
      setRemaining(computeRemaining(targetIso));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  if (!remaining) {
    return (
      <span className="tabular-nums text-sm text-slate-body">
        Menghitung jadwal
      </span>
    );
  }

  if (remaining.passed) {
    return (
      <span className="text-sm font-medium text-status-warning">
        Sesi sedang berlangsung atau telah selesai
      </span>
    );
  }

  return (
    <span className="tabular-nums text-sm font-medium text-charcoal-ink">
      Mulai dalam {remaining.days} hari {remaining.hours} jam {remaining.minutes}{" "}
      menit
    </span>
  );
}
