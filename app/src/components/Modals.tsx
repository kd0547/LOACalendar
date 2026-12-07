import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { LEGION_RAIDS, LEGION_RAID_MAP } from '../constants/lostark';
import type { CreateCalendarPayload, LegionRaidCode, RaidPlanItem } from '../types';

interface CreateCalendarModalProps {
  onClose: () => void;
  onSubmit: (payload: CreateCalendarPayload) => Promise<void>;
}

export function CreateCalendarModal({ onClose, onSubmit }: CreateCalendarModalProps) {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ subject: subject.trim(), description: description.trim() });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>새 캘린더 만들기</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="cal-subject">캘린더 이름</label>
            <input
              id="cal-subject"
              className="input"
              placeholder="예: 모코코 길드 1공대"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="cal-desc">설명</label>
            <textarea
              id="cal-desc"
              className="textarea"
              placeholder="예: 수/토 오후 9시 고정 군단장 레이드 일정"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              취소
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting || !subject.trim()}>
              {submitting ? '생성 중...' : '캘린더 생성'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CreateRaidModalProps {
  calendarId: number;
  defaultDate: string;
  onClose: () => void;
  onAdd: (plan: RaidPlanItem) => void;
}

export function CreateRaidModal({ calendarId, defaultDate, onClose, onAdd }: CreateRaidModalProps) {
  const [legionRaid, setLegionRaid] = useState<LegionRaidCode>('ILLIAKAN_HARD');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [raidStartDate, setRaidStartDate] = useState(defaultDate);
  const [raidStartTime, setRaidStartTime] = useState('21:00');

  const selectedMeta = LEGION_RAID_MAP[legionRaid];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now(),
      calendarId,
      subject: subject.trim() || `${selectedMeta.label} 트라이/숙제`,
      description: description.trim(),
      legionRaid,
      raidStartDate,
      raidStartTime,
      localDraft: true,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>레이드 일정 등록</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="alert alert-info">
          <span>
            백엔드 <code>POST /api/v1/raid</code> 구현 전까지는 브라우저 로컬 임시 일정으로 저장됩니다.
          </span>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="raid-select">군단장 레이드 (LegionRaid)</label>
            <select
              id="raid-select"
              className="select"
              value={legionRaid}
              onChange={(e) => setLegionRaid(e.target.value as LegionRaidCode)}
            >
              {LEGION_RAIDS.map((raid) => (
                <option key={raid.code} value={raid.code}>
                  {raid.label} (Lv.{raid.level} / {raid.headCount}인)
                </option>
              ))}
            </select>
          </div>

          <div className="raid-meta-row">
            <span className="chip chip-gold">권장 Lv.{selectedMeta.level}</span>
            <span className="chip">정원 {selectedMeta.headCount}인</span>
            <span className="chip">{selectedMeta.difficulty}</span>
          </div>

          <div className="field">
            <label htmlFor="raid-subject">일정 제목</label>
            <input
              id="raid-subject"
              className="input"
              placeholder={`예: ${selectedMeta.label} 반숙 1-3관`}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="row-2">
            <div className="field">
              <label htmlFor="raid-date">시작 날짜</label>
              <input
                id="raid-date"
                type="date"
                className="input"
                value={raidStartDate}
                onChange={(e) => setRaidStartDate(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="raid-time">시작 시간</label>
              <input
                id="raid-time"
                type="time"
                className="input"
                value={raidStartTime}
                onChange={(e) => setRaidStartTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="raid-desc">메모 / 조건</label>
            <textarea
              id="raid-desc"
              className="textarea"
              placeholder="예: 디코 필수, 10분 전 집합, 서폿 2자리 모집 중"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              취소
            </button>
            <button type="submit" className="btn btn-primary">
              일정 추가
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
