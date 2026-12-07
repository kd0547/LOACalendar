import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LEGION_RAID_MAP } from '../constants/lostark';
import type { RaidPlanItem } from '../types';

interface CalendarGridProps {
  year: number;
  month: number; // 0-indexed
  selectedDate: string;
  plans: RaidPlanItem[];
  onSelectDate: (dateStr: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
}

const WEEKDAYS = [
  { label: '일', cls: 'sun' },
  { label: '월', cls: '' },
  { label: '화', cls: '' },
  { label: '수 (초기화)', cls: 'wed' },
  { label: '목', cls: '' },
  { label: '금', cls: '' },
  { label: '토', cls: 'sat' },
];

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function CalendarGrid({
  year,
  month,
  selectedDate,
  plans,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onToday,
}: CalendarGridProps) {
  const todayKey = formatDateKey(new Date());
  const firstDayOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells: Array<{ dateKey: string; day: number; outside: boolean; dayOfWeek: number }> = [];

  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const d = new Date(year, month - 1, day);
    cells.push({ dateKey: formatDateKey(d), day, outside: true, dayOfWeek: d.getDay() });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    cells.push({ dateKey: formatDateKey(d), day, outside: false, dayOfWeek: d.getDay() });
  }

  const remaining = (7 - (cells.length % 7)) % 7;
  for (let day = 1; day <= remaining; day++) {
    const d = new Date(year, month + 1, day);
    cells.push({ dateKey: formatDateKey(d), day, outside: true, dayOfWeek: d.getDay() });
  }

  const plansByDate = plans.reduce<Record<string, RaidPlanItem[]>>((acc, plan) => {
    if (!acc[plan.raidStartDate]) acc[plan.raidStartDate] = [];
    acc[plan.raidStartDate].push(plan);
    return acc;
  }, {});

  return (
    <div className="card calendar-card">
      <div className="calendar-header">
        <div className="calendar-month">
          {year}년 {month + 1}월
        </div>
        <div className="calendar-nav">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onPrevMonth} aria-label="이전 달">
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onToday}>
            오늘
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onNextMonth} aria-label="다음 달">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="weekdays">
        {WEEKDAYS.map((wd) => (
          <div key={wd.label} className={`weekday ${wd.cls}`}>
            {wd.label}
          </div>
        ))}
      </div>

      <div className="days-grid">
        {cells.map((cell) => {
          const dayPlans = plansByDate[cell.dateKey] ?? [];
          const isToday = cell.dateKey === todayKey;
          const isSelected = cell.dateKey === selectedDate;

          return (
            <button
              key={cell.dateKey}
              type="button"
              className={`day-cell ${cell.outside ? 'outside' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectDate(cell.dateKey)}
            >
              <div className="day-cell-top">
                <span className="day-number">{cell.day}</span>
                {cell.dayOfWeek === 3 && !cell.outside && <span className="reset-tag">초기화</span>}
              </div>

              {dayPlans.slice(0, 2).map((plan) => {
                const meta = LEGION_RAID_MAP[plan.legionRaid];
                return (
                  <div
                    key={plan.id}
                    className="raid-pill"
                    style={{ borderLeftColor: meta?.accent ?? '#d4af37' }}
                    title={`${plan.raidStartTime} ${plan.subject}`}
                  >
                    {plan.raidStartTime} {meta?.label ?? plan.subject}
                  </div>
                );
              })}

              {dayPlans.length > 2 && (
                <div style={{ fontSize: '0.7rem', color: '#a1adc4', paddingLeft: 4 }}>
                  +{dayPlans.length - 2}건 더 보기
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
