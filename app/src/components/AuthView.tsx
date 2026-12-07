import { useState, type FormEvent } from 'react';
import { CalendarDays, ShieldCheck, Sparkles, Swords, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ApiError, authApi } from '../api/client';

interface AuthViewProps {
  onLoginSuccess: (token: string) => void;
  onEnterDemo: () => void;
}

export function AuthView({ onLoginSuccess, onEnterDemo }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        await authApi.signIn({ email, username, password });
        setNotice('회원가입이 완료되었습니다! 이제 로그인해 주세요.');
        setMode('login');
      } else {
        const token = await authApi.login({ email, password });
        onLoginSuccess(token);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('알 수 없는 오류가 발생했습니다.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="auth-hero">
          <div>
            <span className="auth-badge">
              <Sparkles size={14} /> LOST ARK GUILD PLANNER
            </span>
            <h1 className="brand-font">LOACalendar</h1>
            <p>
              엑셀 대신 웹 캘린더로 길드·공대 레이드 일정을 한눈에 조율하세요.
              Spring Boot JWT 백엔드(<code style={{ color: '#f0cf6e' }}>localhost:8081</code>)와
              바로 연동됩니다.
            </p>
          </div>

          <ul className="auth-highlights">
            <li>
              <CalendarDays size={18} />
              공대/길드별 다중 캘린더 생성 및 주간 초기화(수요일) 표시
            </li>
            <li>
              <Swords size={18} />
              군단장 레이드(발탄~카멘) 권장 레벨·인원 자동 매핑
            </li>
            <li>
              <ShieldCheck size={18} />
              JWT Stateless 인증 기반 사용자별 일정 관리
            </li>
          </ul>
        </section>

        <section className="auth-card">
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError(null);
              }}
            >
              로그인
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => {
                setMode('signup');
                setError(null);
                setNotice(null);
              }}
            >
              회원가입
            </button>
          </div>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="alert alert-success">
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{notice}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="auth-email">이메일</label>
              <input
                id="auth-email"
                type="email"
                className="input"
                placeholder="mokoko@lostark.kr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {mode === 'signup' && (
              <div className="field">
                <label htmlFor="auth-username">닉네임 (대표 캐릭터명)</label>
                <input
                  id="auth-username"
                  type="text"
                  className="input"
                  placeholder="예: 모코코공대장"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-password">비밀번호</label>
              <input
                id="auth-password"
                type="password"
                className="input"
                placeholder="비밀번호 입력"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? '처리 중...'
                : mode === 'login'
                  ? '로그인하고 캘린더 열기'
                  : '계정 만들기'}
            </button>
          </form>

          <div className="auth-divider">또는 서버 없이 미리보기</div>

          <button type="button" className="btn btn-secondary" onClick={onEnterDemo}>
            데모 모드로 UI 먼저 둘러보기
          </button>
        </section>
      </div>
    </div>
  );
}
