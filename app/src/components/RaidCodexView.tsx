import { useState } from 'react';
import { LEGION_RAIDS, LOA_CLASSES } from '../constants/lostark';

const API_ENDPOINTS = [
  { method: 'POST', path: '/api/v1/auth/sign-in', status: '연동 완료', desc: '회원가입 (이메일 중복 체크)' },
  { method: 'POST', path: '/api/v1/auth/login', status: '연동 완료', desc: '로그인 및 JWT 토큰 발급' },
  { method: 'GET', path: '/api/v1/calendar/view', status: '연동 완료', desc: '내 캘린더 목록 조회' },
  { method: 'POST', path: '/api/v1/calendar/create', status: '연동 완료', desc: '새 캘린더 생성' },
  { method: 'GET', path: '/api/v1/raid/{calendarId}', status: '백엔드 작업 중', desc: '레이드 일정 목록 조회 (현재 빈 응답 반환)' },
  { method: 'POST', path: '/api/v1/raid', status: '구현 예정', desc: '레이드 일정 등록 (현재 프론트 로컬 임시 저장)' },
  { method: 'POST', path: '/guild/new', status: '구현 예정', desc: '길드 생성 및 길드원 관리' },
];

export function RaidCodexView() {
  const [bossFilter, setBossFilter] = useState<string>('전체');
  const bosses = ['전체', '발탄', '비아키스', '쿠크세이튼', '아브렐슈드', '일리아칸', '카멘'];

  const filteredRaids =
    bossFilter === '전체'
      ? LEGION_RAIDS
      : LEGION_RAIDS.filter((item) => item.boss === bossFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem' }}>군단장 레이드 도감</h3>
            <p style={{ fontSize: '0.82rem', color: '#a1adc4' }}>
              백엔드 <code>LegionRaid.java</code> Enum과 동기화된 레이드 기준표입니다.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {bosses.map((boss) => (
              <button
                key={boss}
                type="button"
                className={`btn btn-sm ${bossFilter === boss ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setBossFilter(boss)}
              >
                {boss}
              </button>
            ))}
          </div>
        </div>

        <div className="codex-grid">
          {filteredRaids.map((raid) => (
            <div
              key={raid.code}
              className="codex-card"
              style={{ borderLeft: `3px solid ${raid.accent}` }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{raid.label}</div>
              <div className="raid-meta-row">
                <span className="chip chip-gold">Lv.{raid.level}</span>
                <span className="chip">{raid.headCount}인</span>
                <span className="chip">{raid.difficulty}</span>
              </div>
              <code style={{ fontSize: '0.73rem', color: '#6c7891' }}>{raid.code}</code>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 18 }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: 4 }}>지원 직업군 (LoaClass)</h3>
        <p style={{ fontSize: '0.82rem', color: '#a1adc4', marginBottom: 12 }}>
          파티원/길드원 등록 시 사용되는 <code>LoaClass.java</code> 기준 클래스 목록입니다.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {LOA_CLASSES.map((cls) => (
            <span key={cls.code} className={`chip ${cls.isSupport ? 'chip-gold' : ''}`}>
              {cls.label} · {cls.archetype}
              {cls.isSupport ? ' (서폿)' : ''}
            </span>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 18, overflowX: 'auto' }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>백엔드 API 연동 현황</h3>
        <table className="api-table">
          <thead>
            <tr>
              <th>Method</th>
              <th>Endpoint</th>
              <th>상태</th>
              <th>설명</th>
            </tr>
          </thead>
          <tbody>
            {API_ENDPOINTS.map((ep) => (
              <tr key={`${ep.method}-${ep.path}`}>
                <td>
                  <span className={`method-badge method-${ep.method}`}>{ep.method}</span>
                </td>
                <td>
                  <code>{ep.path}</code>
                </td>
                <td>
                  <span className={`chip ${ep.status === '연동 완료' ? 'chip-gold' : ''}`}>
                    {ep.status}
                  </span>
                </td>
                <td style={{ color: '#a1adc4' }}>{ep.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
