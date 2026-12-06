/**
 * Question shape helpers for the studio player.
 * Mirrors the overlay's normalisation: options may be an array of
 * {key, text}, an object {a, b, c, d, e?}, or a JSON string of either.
 */

export interface StudioOption {
  key: string;
  text: string;
}

export function normalizeOptions(q: any): StudioOption[] {
  if (!q?.options) return [];
  let parsed: any = q.options;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return [];
    }
  }
  if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  const arr = [
    { key: "a", text: parsed?.a || "" },
    { key: "b", text: parsed?.b || "" },
    { key: "c", text: parsed?.c || "" },
    { key: "d", text: parsed?.d || "" },
  ];
  if (parsed?.e) arr.push({ key: "e", text: parsed.e });
  return arr.filter((x) => x.text);
}

export function isCorrectOption(q: any, key: string): boolean {
  return (
    !!q?.correctAnswer &&
    String(q.correctAnswer).toLowerCase().includes(key.toLowerCase())
  );
}

/** Bengali option letters — ক খ গ ঘ ঙ for a b c d e. */
export function optionLetter(index: number, key: string): string {
  const letters = ["ক", "খ", "গ", "ঘ", "ঙ"];
  return letters[index] ?? key.toUpperCase();
}

/** Default fallback questions for studio testing (WBCS, WPSC, General Knowledge) */
export const DEFAULT_STUDIO_QUESTIONS = [
  {
    id: "q1",
    question: "ভারতের সংবিধান কবে থেকে কার্যকর হয়?",
    options: [
      { key: "a", text: "১৫ আগস্ট ১৯৪৭" },
      { key: "b", text: "২৬ জানুয়ারি ১৯৫০" },
      { key: "c", text: "২৬ নভেম্বর ১৯৪৯" },
      { key: "d", text: "২ অক্টোবর ১৯৫০" },
    ],
    correctAnswer: "b",
    explanation:
      "ভারতীয় সংবিধান ২৬ নভেম্বর ১৯৪৯ তারিখে সংবিধান সভা কর্তৃক গৃহীত হয় এবং ২৬ জানুয়ারি ১৯৫০ থেকে আনুষ্ঠানিকভাবে সমগ্র ভারতে কার্যকর হয়।",
  },
  {
    id: "q2",
    question: "পশ্চিমবঙ্গের বর্তমান রাজ্যপালের নাম কী?",
    options: [
      { key: "a", text: "জগদীপ ধনখড়" },
      { key: "b", text: "ড. সি. ভি. আনন্দ বোস" },
      { key: "c", text: "কেশবনাথ ত্রিপাঠী" },
      { key: "d", text: "গোপালকৃষ্ণ গান্ধী" },
    ],
    correctAnswer: "b",
    explanation:
      "ড. সি. ভি. আনন্দ বোস ২০২২ সালের নভেম্বর থেকে পশ্চিমবঙ্গের রাজ্যপাল হিসেবে দায়িত্ব পালন করছেন।",
  },
  {
    id: "q3",
    question: "ভারতীয় সংবিধানের খসড়া কমিটির (Drafting Committee) সভাপতি কে ছিলেন?",
    options: [
      { key: "a", text: "ড. বি. আর. আম্বেদকর" },
      { key: "b", text: "জওহরলাল নেহেরু" },
      { key: "c", text: "ড. রাজেন্দ্র প্রসাদ" },
      { key: "d", text: "সর্দার বল্লভভাই প্যাটেল" },
    ],
    correctAnswer: "a",
    explanation:
      "ড. ভীমরাও রামজি আম্বেদকর ছিলেন ভারতীয় সংবিধানের খসড়া কমিটির সভাপতি এবং তাকে ভারতীয় সংবিধানের জনক বলা হয়।",
  },
  {
    id: "q4",
    question: "কলকাতা থেকে দিল্লিতে ব্রিটিশ ভারতের রাজধানী কত সালে স্থানান্তরিত হয়?",
    options: [
      { key: "a", text: "১৯০৫ সালে" },
      { key: "b", text: "১৯১১ সালে" },
      { key: "c", text: "১৯১৯ সালে" },
      { key: "d", text: "১৯৪৭ সালে" },
    ],
    correctAnswer: "b",
    explanation:
      "১৯১১ সালের ১২ই ডিসেম্বর ব্রিটিশ সম্রাট পঞ্চম জর্জের দিল্লি দরবারে রাজধানী কলকাতা থেকে দিল্লিতে স্থানান্তরের ঐতিহাসিক ঘোষণা দেওয়া হয়।",
  },
  {
    id: "q5",
    question: "কোন সংবিধান সংশোধনীর মাধ্যমে ভারতীয় সংবিধানের প্রস্তাবনায় 'সমাজতান্ত্রিক' ও 'ধর্মনিরপেক্ষ' শব্দ যুক্ত হয়?",
    options: [
      { key: "a", text: "৪২তম সংবিধান সংশোধনী (১৯৭৬)" },
      { key: "b", text: "৪৪তম সংবিধান সংশোধনী (১৯৭৮)" },
      { key: "c", text: "৭৩তম সংবিধান সংশোধনী (১৯৯২)" },
      { key: "d", text: "৮৬তম সংবিধান সংশোধনী (২০০২)" },
    ],
    correctAnswer: "a",
    explanation:
      "১৯৭৬ সালের ৪২তম সংবিধান সংশোধনী আইনের মাধ্যমে প্রস্তাবনায় 'সমাজতান্ত্রিক' (Socialist), 'ধর্মনিরপেক্ষ' (Secular) এবং 'সংহতি' (Integrity) শব্দগুলি অন্তর্ভুক্ত করা হয়।",
  },
];
