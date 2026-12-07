import type {
  CalendarItem,
  CreateCalendarPayload,
  JwtUserInfo,
  LoginPayload,
  RaidPlanItem,
  SigninPayload,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';
const TOKEN_STORAGE_KEY = 'loa_calendar_jwt';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_STORAGE_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_STORAGE_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_STORAGE_KEY),
};

export function decodeJwtPayload(token: string): JwtUserInfo | null {
  try {
    const [, payloadPart] = token.split('.');
    if (!payloadPart) return null;
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(json) as {
      sub?: string;
      userId?: number;
      roles?: string[];
      exp?: number;
    };
    return {
      userId: parsed.userId,
      email: parsed.sub ?? 'unknown',
      roles: Array.isArray(parsed.roles) ? parsed.roles : [],
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  expectText = false
): Promise<T> {
  const token = tokenStorage.get();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      '백엔드 서버(localhost:8081)에 연결할 수 없습니다. Spring Boot 서버가 실행 중인지 확인해 주세요.'
    );
  }

  const rawText = await response.text();

  if (!response.ok) {
    let message = `요청 실패 (HTTP ${response.status})`;
    if (rawText) {
      try {
        const parsed = JSON.parse(rawText) as { message?: string; error?: string };
        message = parsed.message || parsed.error || message;
      } catch {
        message = rawText;
      }
    }
    throw new ApiError(response.status, message);
  }

  if (expectText) {
    return rawText as T;
  }

  if (!rawText) {
    return null as T;
  }

  try {
    return JSON.parse(rawText) as T;
  } catch {
    return rawText as T;
  }
}

export const authApi = {
  signIn: (payload: SigninPayload) =>
    request<{ id: number }>('/api/v1/auth/sign-in', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: async (payload: LoginPayload): Promise<string> => {
    const token = await request<string>(
      '/api/v1/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true
    );
    const cleaned = token.replace(/^"|"$/g, '').trim();
    tokenStorage.set(cleaned);
    return cleaned;
  },
};

export const calendarApi = {
  list: async (): Promise<CalendarItem[]> => {
    const data = await request<CalendarItem[] | null>('/api/v1/calendar/view', {
      method: 'GET',
    });
    return Array.isArray(data) ? data : [];
  },

  create: (payload: CreateCalendarPayload) =>
    request<number>('/api/v1/calendar/create', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const raidApi = {
  listByCalendar: async (
    calendarId: number
  ): Promise<{ plans: RaidPlanItem[]; backendIncomplete: boolean }> => {
    const data = await request<unknown>(`/api/v1/raid/${calendarId}`, {
      method: 'GET',
    });
    if (Array.isArray(data)) {
      return { plans: data as RaidPlanItem[], backendIncomplete: false };
    }
    return { plans: [], backendIncomplete: true };
  },
};
