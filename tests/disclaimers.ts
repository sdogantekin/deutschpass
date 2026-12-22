// Written out on purpose, not read from the locale files, so that emptying or
// weakening a required notice (requirements.md, section 1) fails a test.
export const DISCLAIMER_PHRASES = {
  tr: [
    /bağımsız .*BAMF, telc .*devlet kurumuyla bağlantısı yoktur/,
    /resmî değildir.*resmî Almanca metin bağlayıcıdır/,
  ],
  en: [
    /independent .*not affiliated with BAMF, telc, or any government body/,
    /unofficial .*official German text is the only binding version/,
  ],
} as const;
