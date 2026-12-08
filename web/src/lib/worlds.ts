export interface WorldTheme {
  id: string;
  label: string;
  accentHex: string;
  glowRgba: string;
  secondaryGlowRgba: string;
  pillTint: string;
}

export const TOOL_WORLDS: Record<string, WorldTheme> = {
  'video-script': {
    id: 'cinema-violet',
    label: 'Cinema World',
    accentHex: '#A78BFA',
    glowRgba: 'rgba(139, 92, 246, 0.22)',
    secondaryGlowRgba: 'rgba(59, 130, 246, 0.12)',
    pillTint: 'rgba(139, 92, 246, 0.14)',
  },
  'ad-script': {
    id: 'amber-studio',
    label: 'Commercial World',
    accentHex: '#FBBF24',
    glowRgba: 'rgba(245, 158, 11, 0.20)',
    secondaryGlowRgba: 'rgba(239, 68, 68, 0.10)',
    pillTint: 'rgba(245, 158, 11, 0.14)',
  },
  'video-idea': {
    id: 'electric-indigo',
    label: 'Ideation World',
    accentHex: '#818CF8',
    glowRgba: 'rgba(99, 102, 241, 0.22)',
    secondaryGlowRgba: 'rgba(168, 85, 247, 0.12)',
    pillTint: 'rgba(99, 102, 241, 0.14)',
  },
  'video-prompt': {
    id: 'cyan-veo',
    label: 'Veo Motion World',
    accentHex: '#38BDF8',
    glowRgba: 'rgba(14, 165, 233, 0.22)',
    secondaryGlowRgba: 'rgba(6, 182, 212, 0.12)',
    pillTint: 'rgba(14, 165, 233, 0.14)',
  },
  'image-prompt': {
    id: 'rose-lens',
    label: 'Visual Keyframe World',
    accentHex: '#FB7185',
    glowRgba: 'rgba(244, 63, 94, 0.20)',
    secondaryGlowRgba: 'rgba(168, 85, 247, 0.12)',
    pillTint: 'rgba(244, 63, 94, 0.14)',
  },
  'content-calendar': {
    id: 'emerald-flow',
    label: 'Calendar World',
    accentHex: '#34D399',
    glowRgba: 'rgba(16, 185, 129, 0.20)',
    secondaryGlowRgba: 'rgba(59, 130, 246, 0.10)',
    pillTint: 'rgba(16, 185, 129, 0.14)',
  },
};

const FALLBACK_WORLDS: WorldTheme[] = Object.values(TOOL_WORLDS);

export function getWorldForKey(key: string): WorldTheme {
  if (TOOL_WORLDS[key]) return TOOL_WORLDS[key];
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_WORLDS[hash % FALLBACK_WORLDS.length];
}
