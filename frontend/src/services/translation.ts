// Translation Service - AI-powered translation for presentations

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'it', name: 'Italian', native: 'Italiano' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands' },
  { code: 'pl', name: 'Polish', native: 'Polski' },
  { code: 'ru', name: 'Russian', native: 'Русский' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'zh', name: 'Chinese', native: '中文' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt' },
  { code: 'th', name: 'Thai', native: 'ไทย' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'uk', name: 'Ukrainian', native: 'Українська' },
  { code: 'cs', name: 'Czech', native: 'Čeština' },
];

export const LANGUAGES = SUPPORTED_LANGUAGES;

export async function translateText(text: string, targetLang: string, sourceLang?: string): Promise<string> {
  const api = await import('../services/api').then(m => m.api);
  
  const response = await api.post('/api/ai/translate', {
    text,
    target_language: targetLang,
    source_language: sourceLang || 'auto'
  });
  
  return response.data.translation;
}

export async function translateDeck(deck: any, targetLang: string): Promise<any> {
  const api = await import('../services/api').then(m => m.api);
  
  const response = await api.post('/api/ai/translate-deck', {
    deck,
    target_language: targetLang
  });
  
  return response.data;
}

export async function translateBlock(block: any, targetLang: string): Promise<any> {
  const api = await import('../services/api').then(m => m.api);
  
  const response = await api.post('/api/ai/translate-block', {
    block,
    target_language: targetLang
  });
  
  return response.data;
}

export function getLanguageByCode(code: string) {
  return SUPPORTED_LANGUAGES.find(l => l.code === code);
}

export function getLanguageName(code: string): string {
  const lang = getLanguageByCode(code);
  return lang ? `${lang.name} (${lang.native})` : code;
}
