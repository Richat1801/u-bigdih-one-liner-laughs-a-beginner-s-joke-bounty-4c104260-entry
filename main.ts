// One-Liner Laughs entry: a small bank of original one-liners, scored
// against the published judge criteria, writing only the winner.
// Criteria (most important first): single funny sentence, surprise twist,
// clear quick punchline, economy, fresh + relatable.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Joke = {
  text: string;
  twist: number; // 0..10 surprise / turn of phrase
  clarity: number; // 0..10 punchline lands on first read, reads aloud
  freshness: number; // 0..10 fresh and relatable, not stock
};

// Every line below was written for this entry in this session.
const BANK: Joke[] = [
  { text: "I told my phone I needed space, so it deleted my photos to make some.", twist: 9, clarity: 10, freshness: 9 },
  { text: "Adulting is just Googling how long leftovers last while eating them for confidence.", twist: 9, clarity: 9, freshness: 9 },
  { text: "I set five alarms to become a morning person, and all five now respect my decision to stay asleep.", twist: 8, clarity: 9, freshness: 8 },
  { text: "My wallet is like an onion: opening it makes me cry, and somehow there is always another layer of receipts.", twist: 8, clarity: 9, freshness: 7 },
  { text: "I bought a plant to feel responsible, and now we both ignore each other's needs professionally.", twist: 8, clarity: 8, freshness: 8 },
  { text: "I tried to save money by cooking at home, so now I pay restaurant prices for ingredients I burn myself.", twist: 8, clarity: 9, freshness: 8 },
  { text: "My calendar says I am busy, but mostly I am just professionally postponing things with confidence.", twist: 7, clarity: 9, freshness: 8 },
  { text: "I asked my cat for emotional support, and she blinked slowly like a tiny therapist billing by the nap.", twist: 8, clarity: 8, freshness: 8 },
  { text: "I put my phone on silent to focus, then checked it every minute to see if silence had notifications.", twist: 8, clarity: 9, freshness: 8 },
  { text: "I do not need a personal trainer; my jeans already give me honest feedback every morning.", twist: 7, clarity: 9, freshness: 7 },
  { text: "My fridge hums all night like it is keeping a secret, and honestly the leftovers know.", twist: 7, clarity: 8, freshness: 8 },
  { text: "I joined a gym for the confidence, but the mirror there has been brutally honest ever since.", twist: 7, clarity: 9, freshness: 6 },
  { text: "Sorry I am late; my houseplant was thirsty and then we both needed a moment.", twist: 6, clarity: 8, freshness: 7 },
  { text: "My alarm clock wakes me up just to watch me negotiate with my own dreams.", twist: 7, clarity: 8, freshness: 7 },
  { text: "I cleaned my room for guests, so now nobody can find anything, including me.", twist: 7, clarity: 9, freshness: 7 },
  { text: "My budget and I are in a long-distance relationship: we talk, but we never meet.", twist: 8, clarity: 8, freshness: 7 },
];

function isSingleSentence(text: string): boolean {
  const trimmed = text.trim();
  // One terminal punctuation mark, at the end; semicolons/colons are fine.
  const terminals = trimmed.match(/[.!?]/g) ?? [];
  return terminals.length === 1 && /[.!?]$/.test(trimmed);
}

function economy(text: string): number {
  // Judge criterion 4: no wasted words before the laugh. Reward lines
  // in the 55-95 character sweet spot; penalise both stubs and rambling.
  const len = text.length;
  if (len < 40) return 4;
  if (len <= 95) return 10 - Math.abs(75 - len) / 10;
  return Math.max(0, 8 - (len - 95) / 12);
}

function readAloud(text: string): number {
  // Criterion 3 proxy: short average word length reads cleanly out loud;
  // long Latinate words slow the punchline down.
  const words = text.replace(/[^A-Za-z' ]/g, "").split(/\s+/).filter(Boolean);
  const avg = words.reduce((sum, w) => sum + w.length, 0) / words.length;
  return Math.max(0, 10 - Math.max(0, avg - 4.2) * 3);
}

function score(joke: Joke): number {
  if (!isSingleSentence(joke.text)) return -Infinity; // criterion 1 gate
  if (joke.text.length > 200) return -Infinity; // gate cap
  // Weights follow the published order: twist first, then clarity
  // (hand score plus the read-aloud proxy), then economy, then freshness.
  return (
    joke.twist * 4 +
    (joke.clarity + readAloud(joke.text)) * 1.5 +
    economy(joke.text) * 2 +
    joke.freshness * 2
  );
}

// Exact-score ties go to the smaller text, mirroring the contest tie-break.
const ranked = [...BANK].sort(
  (a, b) =>
    score(b) - score(a) ||
    a.text.length - b.text.length ||
    a.text.localeCompare(b.text),
);
const winner = ranked[0].text;
if (!isSingleSentence(winner) || winner.length < 1 || winner.length > 200) {
  throw new Error(`winner failed the gate: ${winner.length} chars`);
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), winner + "\n", "utf8");
console.log(winner);
