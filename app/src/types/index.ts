export interface SigninPayload {
  email: string;
  username: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CalendarItem {
  id: number;
  subject: string;
  description: string;
}

export interface CreateCalendarPayload {
  subject: string;
  description: string;
}

export interface RaidPlanItem {
  id: number;
  calendarId: number;
  subject: string;
  description: string;
  legionRaid: LegionRaidCode;
  raidStartDate: string; // YYYY-MM-DD
  raidStartTime: string; // HH:mm
  localDraft?: boolean;
}

export interface JwtUserInfo {
  userId?: number;
  email: string;
  roles: string[];
  exp?: number;
}

export type LegionRaidCode =
  | 'VALTAN'
  | 'VALTAN_HARD'
  | 'VALTAN_HELL'
  | 'BIACKISS'
  | 'BIACKISS_HARD'
  | 'BIACKISS_HELL'
  | 'KOUKUSATON_REHEARSAL'
  | 'KOUKUSATON'
  | 'KOUKUSATON_HELL'
  | 'ABRELSHUDST_ALL_STAGE'
  | 'ABRELSHUDST_STAGE1_2'
  | 'ABRELSHUDST_STAGE3_4'
  | 'ABRELSHUDST_STAGE5_6'
  | 'ABRELSHUD_DEJAVU'
  | 'ABRELSHUD_HARD_ALL_STAGE'
  | 'ABRELSHUD_HARD_STAGE1_2'
  | 'ABRELSHUD_HARD_STAGE3_4'
  | 'ABRELSHUD_HARD_STAGE5_6'
  | 'ABRELSHUD_HELL'
  | 'ILLIAKAN_EPIDEMIC'
  | 'ILLIAKAN'
  | 'ILLIAKAN_HARD'
  | 'KAMEN';

export type LoaClassCode =
  | 'DESTROYER'
  | 'GUNLANCER'
  | 'BERSERKER'
  | 'PALADIN'
  | 'WARDANCER'
  | 'SCRAPPER'
  | 'SOULFIST'
  | 'GLAIVIER'
  | 'STRIKER'
  | 'DEADEYE'
  | 'ARTILLERIST'
  | 'SHARPSHOOTER'
  | 'MACHINIST'
  | 'GUNSLINGER'
  | 'BARD'
  | 'SUMMONER'
  | 'ARCANIST'
  | 'SORCERESS'
  | 'SHADOWHUNTER'
  | 'DEATHBLADE'
  | 'REAPER'
  | 'PAINTER'
  | 'AEROMANCER'
  | 'NONE';
