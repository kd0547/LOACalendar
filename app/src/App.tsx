import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  Clock,
  LogOut,
  Plus,
  RefreshCw,
  Swords,
  Trash2,
  Users,
} from 'lucide-react';
import {
  ApiError,
  calendarApi,
  decodeJwtPayload,
  raidApi,
  tokenStorage,
} from './api/client';
import { AuthView } from './components/AuthView';
import { CalendarGrid, formatDateKey } from './components/CalendarGrid';
import { CreateCalendarModal, CreateRaidModal } from './components/Modals';
import { RaidCodexView } from './components/RaidCodexView';
import { LEGION_RAID_MAP } from './constants/lostark';
import type { CalendarItem, CreateCalendarPayload, RaidPlanItem } from './types';

const DRAFT_STORAGE_KEY = 'loa_calendar_draft_raids';

function loadDraftPlans(): RaidPlanItem[] {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RaidPlanItem[]) : [];
  } catch {
    return [];
  }
}

function saveDraftPlans(plans: RaidPlanItem[]) {
  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(plans));
}

function createDemoPlans(calendarId: number): RaidPlanItem[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  return [
    {
      id: 1001,
      calendarId,
      subject: '일리아칸 하드 1-3관 고정팟',
      description: '디코 10분 전 집합 · 서폿 2/2 완료',
      legionRaid: 'ILLIAKAN_HARD',
      raidStartDate: formatDateKey(new Date(y, m, Math.min(now.getDate(), 25))),
      raidStartTime: '21:00',
      localDraft: true,
    },
    {
      id: 1002,
      calendarId,
      subject: '아브렐슈드 하드 1-6관',
      description: '초기화 날 빠른 숙제팟',
      legionRaid: 'ABRELSHUD_HARD_ALL_STAGE',
      raidStartDate: formatDateKey(new Date(y, m, Math.min(now.getDate() + 2, 28))),
      raidStartTime: '22:00',
      localDraft: true,
    },
    {
      id: 1003,
      calendarId,
      subject: '쿠크세이튼 노말 4인 마리오',
      description: '부캐 품앗이',
      legionRaid: 'KOUKUSATON',
      raidStartDate: formatDateKey(new Date(y, m, Math.min(now.getDate() + 4, 28))),
      raidStartTime: '20:30',
      localDraft: true,
    },
  ];
}

export default function App() {
  const [token, setToken] = useState<string | null>(() => tokenStorage.get());
  const [demoMode, setDemoMode] = useState(false);

  const [activeTab, setActiveTab] = useState<'calendar' | 'codex'>('calendar');
  const [calendars, setCalendars] = useState<CalendarItem[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<number | null>(null);
  const [serverPlans, setServerPlans] = useState<RaidPlanItem[]>([]);
  const [draftPlans, setDraftPlans] = useState<RaidPlanItem[]>(() => loadDraftPlans());
  const [raidApiIncomplete, setRaidApiIncomplete] = useState(false);

  const [loadingCalendars, setLoadingCalendars] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(formatDateKey(today));

  const [showCreateCalendar, setShowCreateCalendar] = useState(false);
  const [showCreateRaid, setShowCreateRaid] = useState(false);

  const userInfo = useMemo(() => {
    if (demoMode) {
      return { email: 'demo@lostark.kr (데모 모드)', roles: ['ROLE_USER'] };
    }
    return token ? decodeJwtPayload(token) : null;
  }, [token, demoMode]);

  const fetchCalendars = useCallback(async () => {
    if (demoMode) {
      const demoCalendars: CalendarItem[] = [
        { id: 1, subject: '모코코 길드 1공대', description: '주간 군단장 고정 레이드 캘린더' },
        { id: 2, subject: '부캐 품앗이 팟', description: '발탄/비아/쿠크 빠른 숙제용' },
      ];
      setCalendars(demoCalendars);
      setSelectedCalendarId((prev) => prev ?? 1);
      setDraftPlans((prev) => {
        if (prev.length > 0) return prev;
        const seeded = createDemoPlans(1);
        saveDraftPlans(seeded);
        return seeded;
      });
      return;
    }

    if (!token) return;
    setLoadingCalendars(true);
    setErrorBanner(null);
    try {
      const list = await calendarApi.list();
      setCalendars(list);
      setSelectedCalendarId((prev) => {
        if (prev && list.some((c) => c.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        tokenStorage.clear();
        setToken(null);
        return;
      }
      setErrorBanner(err instanceof Error ? err.message : '캘린더 목록을 불러오지 못했습니다.');
    } finally {
      setLoadingCalendars(false);
    }
  }, [demoMode, token]);

  useEffect(() => {
    if (token || demoMode) {
      void fetchCalendars();
    }
  }, [token, demoMode, fetchCalendars]);

  useEffect(() => {
    if (!selectedCalendarId || demoMode || !token) {
      setServerPlans([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const result = await raidApi.listByCalendar(selectedCalendarId);
        if (!cancelled) {
          setServerPlans(result.plans);
          setRaidApiIncomplete(result.backendIncomplete);
        }
      } catch {
        if (!cancelled) {
          setServerPlans([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedCalendarId, demoMode, token]);

  const selectedCalendar = useMemo(
    () => calendars.find((c) => c.id === selectedCalendarId) ?? null,
    [calendars, selectedCalendarId]
  );

  const visiblePlans = useMemo(() => {
    if (!selectedCalendarId) return [];
    const localForCalendar = draftPlans.filter((p) => p.calendarId === selectedCalendarId);
    return [...serverPlans, ...localForCalendar].sort((a, b) =>
      `${a.raidStartDate} ${a.raidStartTime}`.localeCompare(`${b.raidStartDate} ${b.raidStartTime}`)
    );
  }, [selectedCalendarId, serverPlans, draftPlans]);

  const selectedDayPlans = useMemo(
    () => visiblePlans.filter((p) => p.raidStartDate === selectedDate),
    [visiblePlans, selectedDate]
  );

  const handleCreateCalendar = async (payload: CreateCalendarPayload) => {
    setErrorBanner(null);
    if (demoMode) {
      const nextId = Date.now();
      const created: CalendarItem = { id: nextId, ...payload };
      setCalendars((prev) => [...prev, created]);
      setSelectedCalendarId(nextId);
      return;
    }

    const newId = await calendarApi.create(payload);
    await fetchCalendars();
    if (typeof newId === 'number') {
      setSelectedCalendarId(newId);
    }
  };

  const handleAddRaid = (plan: RaidPlanItem) => {
    setDraftPlans((prev) => {
      const next = [...prev, plan];
      saveDraftPlans(next);
      return next;
    });
    setSelectedDate(plan.raidStartDate);
  };

  const handleDeleteDraftRaid = (id: number) => {
    setDraftPlans((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveDraftPlans(next);
      return next;
    });
  };

  const handleLogout = () => {
    tokenStorage.clear();
    setToken(null);
    setDemoMode(false);
    setCalendars([]);
    setSelectedCalendarId(null);
    setServerPlans([]);
  };

  if (!token && !demoMode) {
    return (
      <AuthView
        onLoginSuccess={(jwt) => setToken(jwt)}
        onEnterDemo={() => setDemoMode(true)}
      />
    );
  }

  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Swords size={19} />
          </div>
          <div>
            <div className="brand-title brand-font">LOACalendar</div>
            <div className="brand-sub">Lost Ark Raid Planner</div>
          </div>
        </div>

        <div>
          <div className="nav-section-title">메뉴</div>
          <div className="nav-list">
            <button
              type="button"
              className={`nav-item ${activeTab === 'calendar' ? 'active' : ''}`}
              onClick={() => setActiveTab('calendar')}
            >
              <span className="nav-item-left">
                <CalendarDays size={16} />
                <span className="nav-item-label">레이드 캘린더</span>
              </span>
            </button>
            <button
              type="button"
              className={`nav-item ${activeTab === 'codex' ? 'active' : ''}`}
              onClick={() => setActiveTab('codex')}
            >
              <span className="nav-item-left">
                <BookOpen size={16} />
                <span className="nav-item-label">레이드 도감 · API 현황</span>
              </span>
            </button>
          </div>
        </div>

        <div>
          <div className="nav-section-title">
            <span>내 캘린더 ({calendars.length})</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ padding: '2px 6px' }}
              onClick={() => setShowCreateCalendar(true)}
              title="새 캘린더 만들기"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="nav-list">
            {calendars.length === 0 ? (
              <div className="calendar-empty">
                등록된 캘린더가 없습니다.
                <br />
                우측 상단 <strong>+</strong> 버튼으로 만들어 보세요.
              </div>
            ) : (
              calendars.map((cal) => (
                <button
                  key={cal.id}
                  type="button"
                  className={`nav-item ${activeTab === 'calendar' && selectedCalendarId === cal.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedCalendarId(cal.id);
                    setActiveTab('calendar');
                  }}
                >
                  <span className="nav-item-left">
                    <CalendarDays size={15} />
                    <span className="nav-item-label">{cal.subject}</span>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-pill-email">{userInfo?.email ?? '로그인됨'}</div>
            <div className={`status-dot ${demoMode ? 'demo' : ''}`}>
              {demoMode ? '오프라인 데모 모드' : 'Spring Boot API 연결됨'}
            </div>
          </div>

          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            <LogOut size={15} /> 로그아웃
          </button>
        </div>
      </aside>

      <main className="main-content">
        {activeTab === 'codex' ? (
          <>
            <header className="topbar">
              <div>
                <h2>레이드 도감 &amp; API 연동 현황</h2>
                <p className="topbar-sub">
                  백엔드 도메인 Enum과 현재 연결된 REST API 엔드포인트를 확인할 수 있습니다.
                </p>
              </div>
            </header>
            <RaidCodexView />
          </>
        ) : (
          <>
            <header className="topbar">
              <div>
                <h2>{selectedCalendar ? selectedCalendar.subject : '캘린더를 선택하거나 생성하세요'}</h2>
                <p className="topbar-sub">
                  {selectedCalendar?.description || '공대·길드 캘린더를 만들고 날짜별 레이드 일정을 조율하세요.'}
                </p>
              </div>
              <div className="topbar-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void fetchCalendars()}
                  disabled={loadingCalendars}
                >
                  <RefreshCw size={15} /> 새로고침
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowCreateCalendar(true)}
                >
                  <Plus size={15} /> 새 캘린더
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!selectedCalendar}
                  onClick={() => setShowCreateRaid(true)}
                >
                  <Swords size={15} /> 레이드 추가
                </button>
              </div>
            </header>

            {errorBanner && (
              <div className="alert alert-error">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{errorBanner}</span>
              </div>
            )}

            {raidApiIncomplete && !demoMode && selectedCalendar && (
              <div className="alert alert-info">
                <span>
                  <code>GET /api/v1/raid/{selectedCalendar.id}</code> 엔드포인트가 현재 백엔드에서 빈 응답을 반환 중입니다.
                  백엔드 <code>RaidPlanService</code> 구현이 완료되면 서버 일정이 자동으로 표시됩니다.
                </span>
              </div>
            )}

            {!selectedCalendar ? (
              <div className="card empty-state" style={{ padding: 56 }}>
                <CalendarDays size={36} style={{ color: '#d4af37' }} />
                <strong style={{ color: '#f1f4f9', fontSize: '1.05rem' }}>
                  아직 생성된 캘린더가 없습니다
                </strong>
                <span>첫 번째 길드/공대 캘린더를 만들고 레이드 일정을 관리해 보세요.</span>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ marginTop: 8 }}
                  onClick={() => setShowCreateCalendar(true)}
                >
                  <Plus size={16} /> 첫 캘린더 만들기
                </button>
              </div>
            ) : (
              <div className="calendar-layout">
                <CalendarGrid
                  year={viewYear}
                  month={viewMonth}
                  selectedDate={selectedDate}
                  plans={visiblePlans}
                  onSelectDate={setSelectedDate}
                  onPrevMonth={() => {
                    if (viewMonth === 0) {
                      setViewYear((y) => y - 1);
                      setViewMonth(11);
                    } else {
                      setViewMonth((m) => m - 1);
                    }
                  }}
                  onNextMonth={() => {
                    if (viewMonth === 11) {
                      setViewYear((y) => y + 1);
                      setViewMonth(0);
                    } else {
                      setViewMonth((m) => m + 1);
                    }
                  }}
                  onToday={() => {
                    const now = new Date();
                    setViewYear(now.getFullYear());
                    setViewMonth(now.getMonth());
                    setSelectedDate(formatDateKey(now));
                  }}
                />

                <section className="card detail-card">
                  <div className="detail-header">
                    <div>
                      <div className="detail-date">{selectedDate}</div>
                      <div style={{ fontSize: '0.78rem', color: '#a1adc4' }}>
                        예정된 레이드 {selectedDayPlans.length}건
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setShowCreateRaid(true)}
                    >
                      <Plus size={14} /> 추가
                    </button>
                  </div>

                  {selectedDayPlans.length === 0 ? (
                    <div className="empty-state">
                      <Swords size={26} />
                      <span>선택한 날짜에 등록된 레이드가 없습니다.</span>
                    </div>
                  ) : (
                    <div className="raid-list">
                      {selectedDayPlans.map((plan) => {
                        const meta = LEGION_RAID_MAP[plan.legionRaid];
                        return (
                          <article
                            key={plan.id}
                            className="raid-card"
                            style={{ borderLeftColor: meta?.accent ?? '#d4af37' }}
                          >
                            <div className="raid-card-top">
                              <div className="raid-card-title">{plan.subject}</div>
                              {plan.localDraft && (
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  style={{ padding: 4 }}
                                  onClick={() => handleDeleteDraftRaid(plan.id)}
                                  title="임시 일정 삭제"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>

                            <div className="raid-meta-row">
                              <span className="chip chip-gold">{meta?.label ?? plan.legionRaid}</span>
                              <span className="chip">
                                <Clock size={12} /> {plan.raidStartTime}
                              </span>
                              {meta && (
                                <span className="chip">
                                  <Users size={12} /> {meta.headCount}인 · Lv.{meta.level}
                                </span>
                              )}
                              {plan.localDraft && <span className="chip">로컬 임시</span>}
                            </div>

                            {plan.description && <p className="raid-desc">{plan.description}</p>}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            )}
          </>
        )}
      </main>

      {showCreateCalendar && (
        <CreateCalendarModal
          onClose={() => setShowCreateCalendar(false)}
          onSubmit={handleCreateCalendar}
        />
      )}

      {showCreateRaid && selectedCalendar && (
        <CreateRaidModal
          calendarId={selectedCalendar.id}
          defaultDate={selectedDate}
          onClose={() => setShowCreateRaid(false)}
          onAdd={handleAddRaid}
        />
      )}
    </div>
  );
}
