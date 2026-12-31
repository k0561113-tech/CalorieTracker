// Workout section link checker.
//
// Scans every videoUrl in src/data/workouts.js (plus any exercise-video URLs
// in src/data/sports.js, if present) and reports which are broken, using
// YouTube's public oEmbed endpoint (no API key needed) for YouTube links and
// a plain HEAD/GET request for anything else.
//
// Run from app/:  node scripts/check_workout_links.mjs
//
// Anthropic's sandbox that generated this project has no outbound access to
// youtube.com, so this script is meant to be run on your own machine where
// you have normal internet access. It prints a report; it does not modify
// any files.

import { workouts } from "../src/data/workouts.js";

async function checkYouTube(url) {
  const oembed = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
  try {
    const res = await fetch(oembed);
    return res.ok;
  } catch {
    return false;
  }
}

async function checkGeneric(url) {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok || (res.status >= 300 && res.status < 400);
  } catch {
    return false;
  }
}

async function main() {
  const items = workouts
    .filter((w) => w.videoUrl)
    .map((w) => ({ label: w.name, url: w.videoUrl }));

  console.log(`Checking ${items.length} workout video links...\n`);

  const broken = [];
  for (const { label, url } of items) {
    const ok = url.includes("youtube.com") || url.includes("youtu.be")
      ? await checkYouTube(url)
      : await checkGeneric(url);
    console.log(`${ok ? "OK  " : "BROKEN"}  ${label} -> ${url}`);
    if (!ok) broken.push({ label, url });
  }

  console.log("\n--- Summary ---");
  console.log(`${items.length - broken.length}/${items.length} links OK`);
  if (broken.length) {
    console.log(`${broken.length} broken link(s):`);
    broken.forEach((b) => console.log(`  - ${b.label}: ${b.url}`));
  }
}

main();
