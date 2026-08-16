const SCAM_KEYWORDS = [
  "registration fee",
  "processing fee",
  "security deposit",
  "pay to apply",
  "advance payment",
  "joining fee",
  "training fee",
  "mlm",
  "multi-level marketing",
  "pyramid",
  "no experience high salary",
  "work from home earn",
  "investment required",
  "send money",
];

/** Cheap keyword scan for scam patterns. A hit doesn't auto-reject — it just flags the listing for closer admin review. */
export function scanForScamKeywords(text: string): string[] {
  const lower = text.toLowerCase();
  return SCAM_KEYWORDS.filter((kw) => lower.includes(kw));
}
