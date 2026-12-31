import { useEffect, useRef } from "react";

const CHECK_INTERVAL_MS = 30 * 1000; // poll every 30s, per spec
const FIRED_STORAGE_KEY = "nutrilife_fired_reminders";

/**
 * Plays a short attention-grabbing alarm tone using the Web Audio API,
 * so the alert doesn't depend on shipping/hosting an audio file.
 */
function playAlarmTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const beepAt = (startTime, freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.3, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.4);
    };
    const now = ctx.currentTime;
    beepAt(now, 880);
    beepAt(now + 0.45, 880);
    beepAt(now + 0.9, 1046.5);
  } catch (e) {
    console.warn("Alarm tone failed to play:", e);
  }
}

function loadFiredMap() {
  try {
    return JSON.parse(localStorage.getItem(FIRED_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveFiredMap(map) {
  localStorage.setItem(FIRED_STORAGE_KEY, JSON.stringify(map));
}

/**
 * Global hook: polls the user's active meal/medication reminders and fires a
 * real-time, alarm-style notification (Notification API + Service Worker +
 * sound) the moment one becomes due - even if the user isn't on the meals
 * page, as long as the tab is open (in foreground or minimized).
 */
export function useMealReminderAlarm() {
  const swRegistrationRef = useRef(null);

  useEffect(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/reminder-sw.js")
        .then((reg) => {
          swRegistrationRef.current = reg;
        })
        .catch((err) => console.warn("Reminder service worker failed:", err));
    }
  }, []);

  useEffect(() => {
    const checkReminders = async () => {
      const token = localStorage.getItem("token");
      if (!token || Notification.permission !== "granted") return;

      let reminders = [];
      try {
        const res = await fetch("http://localhost:8000/api/v1/meal-reminders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        reminders = await res.json();
        if (!Array.isArray(reminders)) return;
      } catch {
        return; // offline / server down - just skip this tick
      }

      const now = new Date();
      const todayKey = now.toISOString().slice(0, 10);
      const nowHM = now.toTimeString().slice(0, 5); // "HH:MM"
      const firedMap = loadFiredMap();
      const firedToday = firedMap[todayKey] || {};
      let changed = false;

      for (const rem of reminders) {
        if (!rem.is_active) continue;
        const remHM = (rem.reminder_time || "").slice(0, 5);
        if (remHM !== nowHM) continue;
        if (firedToday[rem.id]) continue; // already alerted for this one today

        const title = "\u23f0 NutriLife Reminder";
        const body = `Time for ${rem.meal_type}! (${remHM})`;

        if (swRegistrationRef.current) {
          swRegistrationRef.current.active?.postMessage({
            type: "SHOW_REMINDER",
            title,
            body,
            tag: `reminder-${rem.id}`,
          });
        } else {
          new Notification(title, { body, requireInteraction: true });
        }
        playAlarmTone();

        firedToday[rem.id] = true;
        changed = true;
      }

      if (changed) {
        // Keep only today's entries so the map doesn't grow forever.
        saveFiredMap({ [todayKey]: firedToday });
      }
    };

    checkReminders();
    const interval = setInterval(checkReminders, CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);
}
