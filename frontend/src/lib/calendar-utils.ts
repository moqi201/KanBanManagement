export interface CalendarDayCell {
  dateStr: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  monthShortLabel?: string;
}

export function formatLocalDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function buildMonthGrid(year: number, monthIndex: number): CalendarDayCell[] {
  const todayStr = formatLocalDateISO(new Date());
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const startDayOfWeek = firstDayOfMonth.getDay();
  const startDate = new Date(year, monthIndex, 1 - startDayOfWeek);

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = startDayOfWeek + daysInMonth > 35 ? 42 : 35;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const current = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + i
    );
    const dateStr = formatLocalDateISO(current);
    const dayNumber = current.getDate();

    cells.push({
      dateStr,
      dayNumber,
      isCurrentMonth: current.getMonth() === monthIndex,
      isToday: dateStr === todayStr,
      monthShortLabel:
        dayNumber === 1
          ? current.toLocaleDateString("id-ID", { month: "short" })
          : undefined,
    });
  }

  return cells;
}

export function buildWeekGrid(anchorDate: Date): CalendarDayCell[] {
  const todayStr = formatLocalDateISO(new Date());
  const startOfWeek = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    anchorDate.getDate() - anchorDate.getDay()
  );

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 7; i++) {
    const current = new Date(
      startOfWeek.getFullYear(),
      startOfWeek.getMonth(),
      startOfWeek.getDate() + i
    );
    const dateStr = formatLocalDateISO(current);
    const dayNumber = current.getDate();

    cells.push({
      dateStr,
      dayNumber,
      isCurrentMonth: current.getMonth() === anchorDate.getMonth(),
      isToday: dateStr === todayStr,
      monthShortLabel:
        dayNumber === 1
          ? current.toLocaleDateString("id-ID", { month: "short" })
          : undefined,
    });
  }

  return cells;
}
