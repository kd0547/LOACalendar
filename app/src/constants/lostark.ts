import type { LegionRaidCode, LoaClassCode } from '../types';

export interface LegionRaidMeta {
  code: LegionRaidCode;
  boss: string;
  label: string;
  difficulty: '노말' | '하드' | '헬' | '리허설/데자뷰/에피데믹' | '기타';
  level: number;
  headCount: number;
  accent: string;
}

export const LEGION_RAIDS: LegionRaidMeta[] = [
  { code: 'VALTAN', boss: '발탄', label: '발탄 노말', difficulty: '노말', level: 1415, headCount: 8, accent: '#52b788' },
  { code: 'VALTAN_HARD', boss: '발탄', label: '발탄 하드', difficulty: '하드', level: 1445, headCount: 8, accent: '#2d936c' },
  { code: 'VALTAN_HELL', boss: '발탄', label: '발탄 헬', difficulty: '헬', level: 1445, headCount: 8, accent: '#e05252' },

  { code: 'BIACKISS', boss: '비아키스', label: '비아키스 노말', difficulty: '노말', level: 1430, headCount: 8, accent: '#d96b98' },
  { code: 'BIACKISS_HARD', boss: '비아키스', label: '비아키스 하드', difficulty: '하드', level: 1460, headCount: 8, accent: '#c4457b' },
  { code: 'BIACKISS_HELL', boss: '비아키스', label: '비아키스 헬', difficulty: '헬', level: 1460, headCount: 8, accent: '#e05252' },

  { code: 'KOUKUSATON_REHEARSAL', boss: '쿠크세이튼', label: '쿠크세이튼 리허설', difficulty: '리허설/데자뷰/에피데믹', level: 1385, headCount: 4, accent: '#f4a261' },
  { code: 'KOUKUSATON', boss: '쿠크세이튼', label: '쿠크세이튼 노말', difficulty: '노말', level: 1475, headCount: 4, accent: '#e76f51' },
  { code: 'KOUKUSATON_HELL', boss: '쿠크세이튼', label: '쿠크세이튼 헬', difficulty: '헬', level: 1475, headCount: 4, accent: '#e05252' },

  { code: 'ABRELSHUD_DEJAVU', boss: '아브렐슈드', label: '아브렐슈드 데자뷰', difficulty: '리허설/데자뷰/에피데믹', level: 1430, headCount: 8, accent: '#9d7cd8' },
  { code: 'ABRELSHUDST_STAGE1_2', boss: '아브렐슈드', label: '아브 노말 1-2관', difficulty: '노말', level: 1490, headCount: 8, accent: '#8e6ce6' },
  { code: 'ABRELSHUDST_STAGE3_4', boss: '아브렐슈드', label: '아브 노말 3-4관', difficulty: '노말', level: 1500, headCount: 8, accent: '#8e6ce6' },
  { code: 'ABRELSHUDST_STAGE5_6', boss: '아브렐슈드', label: '아브 노말 5-6관', difficulty: '노말', level: 1520, headCount: 8, accent: '#7c57db' },
  { code: 'ABRELSHUDST_ALL_STAGE', boss: '아브렐슈드', label: '아브 노말 1-6관', difficulty: '노말', level: 1520, headCount: 8, accent: '#7c57db' },
  { code: 'ABRELSHUD_HARD_STAGE1_2', boss: '아브렐슈드', label: '아브 하드 1-2관', difficulty: '하드', level: 1540, headCount: 8, accent: '#6d44cf' },
  { code: 'ABRELSHUD_HARD_STAGE3_4', boss: '아브렐슈드', label: '아브 하드 3-4관', difficulty: '하드', level: 1550, headCount: 8, accent: '#6d44cf' },
  { code: 'ABRELSHUD_HARD_STAGE5_6', boss: '아브렐슈드', label: '아브 하드 5-6관', difficulty: '하드', level: 1560, headCount: 8, accent: '#5b32bd' },
  { code: 'ABRELSHUD_HARD_ALL_STAGE', boss: '아브렐슈드', label: '아브 하드 1-6관', difficulty: '하드', level: 1560, headCount: 8, accent: '#5b32bd' },
  { code: 'ABRELSHUD_HELL', boss: '아브렐슈드', label: '아브렐슈드 헬', difficulty: '헬', level: 1560, headCount: 8, accent: '#e05252' },

  { code: 'ILLIAKAN_EPIDEMIC', boss: '일리아칸', label: '일리아칸 에피데믹', difficulty: '리허설/데자뷰/에피데믹', level: 1500, headCount: 8, accent: '#4ea8de' },
  { code: 'ILLIAKAN', boss: '일리아칸', label: '일리아칸 노말', difficulty: '노말', level: 1580, headCount: 8, accent: '#3a95d1' },
  { code: 'ILLIAKAN_HARD', boss: '일리아칸', label: '일리아칸 하드', difficulty: '하드', level: 1600, headCount: 8, accent: '#277bb5' },

  { code: 'KAMEN', boss: '카멘', label: '카멘', difficulty: '기타', level: 1610, headCount: 8, accent: '#d4af37' },
];

export const LEGION_RAID_MAP: Record<LegionRaidCode, LegionRaidMeta> = Object.fromEntries(
  LEGION_RAIDS.map((item) => [item.code, item])
) as Record<LegionRaidCode, LegionRaidMeta>;

export interface LoaClassMeta {
  code: LoaClassCode;
  label: string;
  archetype: '전사' | '무도가' | '헌터' | '마법사' | '암살자' | '스페셜리스트' | '미지정';
  isSupport?: boolean;
}

export const LOA_CLASSES: LoaClassMeta[] = [
  { code: 'DESTROYER', label: '디스트로이어', archetype: '전사' },
  { code: 'GUNLANCER', label: '워로드', archetype: '전사' },
  { code: 'BERSERKER', label: '버서커', archetype: '전사' },
  { code: 'PALADIN', label: '홀리나이트', archetype: '전사', isSupport: true },
  { code: 'WARDANCER', label: '배틀마스터', archetype: '무도가' },
  { code: 'SCRAPPER', label: '인파이터', archetype: '무도가' },
  { code: 'SOULFIST', label: '기공사', archetype: '무도가' },
  { code: 'GLAIVIER', label: '창술사', archetype: '무도가' },
  { code: 'STRIKER', label: '스트라이커', archetype: '무도가' },
  { code: 'DEADEYE', label: '데빌헌터', archetype: '헌터' },
  { code: 'ARTILLERIST', label: '블래스터', archetype: '헌터' },
  { code: 'SHARPSHOOTER', label: '호크아이', archetype: '헌터' },
  { code: 'MACHINIST', label: '스카우터', archetype: '헌터' },
  { code: 'GUNSLINGER', label: '건슬링어', archetype: '헌터' },
  { code: 'BARD', label: '바드', archetype: '마법사', isSupport: true },
  { code: 'SUMMONER', label: '서머너', archetype: '마법사' },
  { code: 'ARCANIST', label: '아르카나', archetype: '마법사' },
  { code: 'SORCERESS', label: '소서리스', archetype: '마법사' },
  { code: 'SHADOWHUNTER', label: '데모닉', archetype: '암살자' },
  { code: 'DEATHBLADE', label: '블레이드', archetype: '암살자' },
  { code: 'REAPER', label: '리퍼', archetype: '암살자' },
  { code: 'PAINTER', label: '도화가', archetype: '스페셜리스트', isSupport: true },
  { code: 'AEROMANCER', label: '기상술사', archetype: '스페셜리스트' },
];
