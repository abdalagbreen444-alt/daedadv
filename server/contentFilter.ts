const prohibitedWords = [
  "كفر", "كافر", "لعنة", "ملعون", "شرك", "مشرك",
  "كلب", "حمار", "خنزير", "حقير", "قذر", "وسخ",
  "غبي", "احمق", "تافه", "سافل", "وضيع", "منحط",
  "زفت", "خرا", "طيز", "كس", "زب", "نيك",
  "fuck", "shit", "ass", "damn", "bitch", "bastard",
  "idiot", "stupid", "moron", "dumb",
  "כפרה", "קללה", "זונה", "מטומטם", "אידיוט"
];

export function containsProhibitedContent(text: string): boolean {
  if (!text) return false;
  const lowerText = text.toLowerCase();
  return prohibitedWords.some(word => lowerText.includes(word.toLowerCase()));
}

export function sanitizeText(text: string): string {
  if (!text) return text;
  let sanitized = text;
  prohibitedWords.forEach(word => {
    const regex = new RegExp(word, 'gi');
    sanitized = sanitized.replace(regex, '***');
  });
  return sanitized;
}
