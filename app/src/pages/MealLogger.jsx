import { Header } from "@/components/ui/header-2";
import { Footerdemo } from "@/components/blocks/footer-section";
import { Maximize, Loader2, Camera, Laptop, X, Minus, Plus, GlassWater, Utensils, Trash2, Mail } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/toast";
export function MealLoggerPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportPeriod, setExportPeriod] = useState("today");
  const [exportEmail, setExportEmail] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [stats, setStats] = useState({
    consumed: 0,
    goal: 2000,
    remaining: 2000,
    protein: 0,
    carbs: 0,
    fat: 0,
    totalWater: 0,
    waterGoal: 3000
  });
  const [water, setWater] = useState(0);
  const [waterUpdating, setWaterUpdating] = useState(false);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [swapSuggestion, setSwapSuggestion] = useState(null);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [stream, setStream] = useState(null);
  const [showQuantityModal, setShowQuantityModal] = useState(false);
  const [showManualLog, setShowManualLog] = useState(false);
  const [manualEntry, setManualEntry] = useState({
    food_name: "",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    quantity: 1,
    unit: "unit",
    is_beverage: false
  });
  const [isSavingManual, setIsSavingManual] = useState(false);
  const [currentDetection, setCurrentDetection] = useState(null);
  const [quantityInput, setQuantityInput] = useState(1);
  const scannerRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = event => {
      if (scannerRef.current && !scannerRef.current.contains(event.target)) {
        setShowOptions(false);
      }
    };
    if (showOptions) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showOptions]);
  const fetchTodayData = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    const headers = {
      Authorization: `Bearer ${token}`
    };
    Promise.all([fetch("http://localhost:8000/api/v1/calories/today", {
      headers
    }).then(r => r.json()), fetch("http://localhost:8000/api/v1/meals/today", {
      headers
    }).then(r => r.json()), fetch("http://localhost:8000/api/v1/water/today", {
      headers
    }).then(r => r.json())]).then(([todayRes, mealsRes, waterRes]) => {
      setStats(todayRes.goal ? todayRes : {
        consumed: 0,
        goal: 2000,
        remaining: 2000,
        protein: 0,
        carbs: 0,
        fat: 0
      });
      setMeals(mealsRes.meals || []);
      setWater(waterRes.amount_ml || 0);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  };
  const handleWaterChange = async (delta) => {
    const token = localStorage.getItem("token");
    if (!token || waterUpdating) return;
    // Optimistic clamp so the UI feels instant
    const optimistic = Math.max(0, Math.min(5000, water + delta));
    setWater(optimistic);
    setWaterUpdating(true);
    try {
      const res = await fetch("http://localhost:8000/api/v1/water/today", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ delta_ml: delta })
      });
      const data = await res.json();
      if (res.ok) {
        setWater(data.amount_ml);
      } else {
        showToast?.(data.error || "Could not update water intake", "error");
        setWater(water); // revert
      }
    } catch (err) {
      console.error(err);
      setWater(water); // revert
      showToast?.("Could not update water intake", "error");
    } finally {
      setWaterUpdating(false);
    }
  };
  useEffect(() => {
    fetchTodayData();
  }, []);
  const handleDeleteMeal = async (mealId) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setDeletingId(mealId);
    try {
      const res = await fetch(`http://localhost:8000/api/v1/meals/${mealId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok && res.status !== 204) throw new Error("Failed to delete meal");
      showToast("Meal deleted");
      fetchTodayData();
    } catch (err) {
      console.error(err);
      showToast("Couldn't delete that meal. Try again.", "error");
    } finally {
      setDeletingId(null);
    }
  };
  const [exportError, setExportError] = useState("");

  /** Build a rich HTML meal report with full nutrition data */
  const buildReportHtml = (mealsList, periodLabel, startStr, endStr, userName) => {
    const totals = { calories:0, protein:0, carbs:0, fat:0, fiber:0, sugar:0, sodium:0, cholesterol:0 };

    // Group meals by date for a cleaner layout
    const byDate = {};
    mealsList.forEach(m => {
      const day = m.created_at.slice(0, 10); // "YYYY-MM-DD"
      if (!byDate[day]) byDate[day] = [];
      byDate[day].push(m);
      totals.calories    += m.calories    || 0;
      totals.protein     += m.protein     || 0;
      totals.carbs       += m.carbs       || 0;
      totals.fat         += m.fat         || 0;
      totals.fiber       += m.fiber       || 0;
      totals.sugar       += m.sugar       || 0;
      totals.sodium      += m.sodium      || 0;
      totals.cholesterol += m.cholesterol || 0;
    });

    const scoreBadge = (score) => {
      if (score == null) return "";
      const bg  = score >= 8 ? "#d1fae5" : score >= 5 ? "#fef9c3" : "#fee2e2";
      const col = score >= 8 ? "#065f46" : score >= 5 ? "#713f12" : "#991b1b";
      return `<span style="background:${bg};color:${col};font-size:10px;font-weight:700;
        padding:2px 6px;border-radius:999px;margin-left:6px;">⭐ ${score}/10</span>`;
    };

    let dayBlocks = "";
    Object.keys(byDate).sort().forEach(day => {
      const meals = byDate[day];
      const dayLabel = new Date(day + "T00:00:00").toLocaleDateString("en-IN", {
        weekday:"long", day:"numeric", month:"long", year:"numeric"
      });
      const dayCalories = meals.reduce((s, m) => s + (m.calories || 0), 0);

      let rows = "";
      meals.forEach(m => {
        const time = new Date(m.created_at).toLocaleTimeString("en-IN", {
          hour:"2-digit", minute:"2-digit"
        });
        const mealTypeColor = {
          breakfast:"#3b82f6", lunch:"#f59e0b", dinner:"#8b5cf6",
          snack:"#10b981", beverage:"#06b6d4"
        }[m.meal_type] || "#6b7280";

        rows += `
          <tr style="border-bottom:1px solid #f3f4f6;">
            <td style="padding:10px 8px;font-size:12px;color:#6b7280;">${time}</td>
            <td style="padding:10px 8px;">
              <span style="font-weight:600;font-size:13px;text-transform:capitalize;">${m.food_name}</span>
              ${scoreBadge(m.score)}
              <br>
              <span style="display:inline-block;margin-top:3px;background:${mealTypeColor}22;
                color:${mealTypeColor};font-size:10px;font-weight:700;padding:1px 6px;
                border-radius:999px;text-transform:capitalize;">${m.meal_type}</span>
            </td>
            <td style="padding:10px 8px;text-align:right;font-weight:700;font-size:13px;">${Math.round(m.calories)}</td>
            <td style="padding:10px 8px;text-align:right;font-size:12px;color:#374151;">${Math.round(m.protein)}g</td>
            <td style="padding:10px 8px;text-align:right;font-size:12px;color:#374151;">${Math.round(m.carbs)}g</td>
            <td style="padding:10px 8px;text-align:right;font-size:12px;color:#374151;">${Math.round(m.fat)}g</td>
            <td style="padding:10px 8px;text-align:right;font-size:12px;color:#6b7280;">${Math.round(m.fiber)}g</td>
            <td style="padding:10px 8px;text-align:right;font-size:12px;color:#6b7280;">${Math.round(m.sugar)}g</td>
            <td style="padding:10px 8px;text-align:right;font-size:12px;color:#6b7280;">${Math.round(m.sodium)}mg</td>
          </tr>`;
      });

      dayBlocks += `
        <div style="margin-bottom:28px;">
          <div style="display:flex;justify-content:space-between;align-items:center;
            padding:8px 12px;background:#f0fdf4;border-left:4px solid #16a34a;border-radius:4px;margin-bottom:4px;">
            <span style="font-weight:700;font-size:13px;color:#15803d;">${dayLabel}</span>
            <span style="font-weight:800;font-size:13px;color:#15803d;">${Math.round(dayCalories)} kcal</span>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:12px;">
            <thead>
              <tr style="background:#f9fafb;border-bottom:2px solid #e5e7eb;">
                <th style="padding:8px;text-align:left;color:#9ca3af;font-weight:600;">Time</th>
                <th style="padding:8px;text-align:left;color:#9ca3af;font-weight:600;">Food</th>
                <th style="padding:8px;text-align:right;color:#9ca3af;font-weight:600;">Cal</th>
                <th style="padding:8px;text-align:right;color:#9ca3af;font-weight:600;">Protein</th>
                <th style="padding:8px;text-align:right;color:#9ca3af;font-weight:600;">Carbs</th>
                <th style="padding:8px;text-align:right;color:#9ca3af;font-weight:600;">Fat</th>
                <th style="padding:8px;text-align:right;color:#9ca3af;font-weight:600;">Fiber</th>
                <th style="padding:8px;text-align:right;color:#9ca3af;font-weight:600;">Sugar</th>
                <th style="padding:8px;text-align:right;color:#9ca3af;font-weight:600;">Sodium</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
    });

    const generatedOn = new Date().toLocaleDateString("en-IN", {
      day:"numeric", month:"long", year:"numeric", hour:"2-digit", minute:"2-digit"
    });

    const totalStats = [
      ["🔥 Calories",    `${Math.round(totals.calories)} kcal`],
      ["💪 Protein",     `${Math.round(totals.protein)} g`],
      ["🍞 Carbs",       `${Math.round(totals.carbs)} g`],
      ["🥑 Fat",         `${Math.round(totals.fat)} g`],
      ["🌾 Fiber",       `${Math.round(totals.fiber)} g`],
      ["🍬 Sugar",       `${Math.round(totals.sugar)} g`],
      ["🧂 Sodium",      `${Math.round(totals.sodium)} mg`],
      ["🥚 Cholesterol", `${Math.round(totals.cholesterol)} mg`],
    ];

    return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:16px;background:#f3f4f6;font-family:-apple-system,Segoe UI,Roboto,sans-serif;">
<div style="max-width:680px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

  <!-- Header -->
  <div style="background:linear-gradient(135deg,#16a34a 0%,#22c55e 60%,#84cc16 100%);padding:36px 32px;text-align:center;">
    <div style="font-size:36px;margin-bottom:8px;">🥗</div>
    <h1 style="color:#fff;margin:0 0 4px 0;font-size:28px;font-weight:800;letter-spacing:-0.5px;">NutriLife</h1>
    <p style="color:rgba(255,255,255,0.9);margin:0;font-size:15px;font-weight:500;">Meal & Nutrition Report</p>
    <div style="margin-top:16px;display:inline-block;background:rgba(255,255,255,0.2);
      padding:6px 20px;border-radius:999px;">
      <span style="color:#fff;font-weight:700;font-size:14px;">${periodLabel}</span>
      <span style="color:rgba(255,255,255,0.7);font-size:12px;margin-left:8px;">${startStr} → ${endStr}</span>
    </div>
  </div>

  <!-- Intro -->
  <div style="padding:24px 32px;background:#f0fdf4;border-bottom:1px solid #d1fae5;">
    <p style="margin:0;font-size:14px;color:#374151;">
      Hi <strong>${userName}</strong> 👋 — here is your complete nutrition report for <strong>${periodLabel}</strong>.
      It includes every logged meal with full macros and micronutrients.
    </p>
    <p style="margin:8px 0 0 0;font-size:12px;color:#9ca3af;">Generated on ${generatedOn} · ${mealsList.length} meals total</p>
  </div>

  <!-- Summary Stats -->
  <div style="padding:24px 32px;border-bottom:1px solid #e5e7eb;">
    <h2 style="margin:0 0 16px 0;font-size:16px;font-weight:700;color:#111827;">📊 Period Totals</h2>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
      ${totalStats.map(([label, val]) => `
        <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:12px;text-align:center;">
          <p style="margin:0 0 4px 0;font-size:11px;color:#6b7280;font-weight:600;">${label}</p>
          <p style="margin:0;font-size:15px;font-weight:800;color:#111827;">${val}</p>
        </div>`).join("")}
    </div>
  </div>

  <!-- Daily Meal Breakdown -->
  <div style="padding:24px 32px;">
    <h2 style="margin:0 0 20px 0;font-size:16px;font-weight:700;color:#111827;">🍽️ Daily Breakdown</h2>
    ${dayBlocks || `<p style="color:#9ca3af;text-align:center;padding:32px;">No meals logged in this period.</p>`}
  </div>

  <!-- Footer -->
  <div style="padding:20px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;">
    <p style="margin:0;font-size:12px;color:#9ca3af;">
      Sent by <strong style="color:#16a34a;">NutriLife</strong> · Your AI Nutrition Companion<br>
      <span style="font-size:11px;">This report is for personal reference only.</span>
    </p>
  </div>

</div>
</body>
</html>`;
  };

  const handleExportMeals = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setIsExporting(true);
    setExportError("");

    try {
      // ── Step 1: calculate date range ─────────────────────────────────────
      const pad = n => String(n).padStart(2, "0");
      const fmt = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
      const today = new Date();
      const todayStr = fmt(today);

      let startStr = todayStr;
      let periodLabel = "Today";

      if (exportPeriod === "week") {
        const mon = new Date(today);
        const day = today.getDay();
        mon.setDate(today.getDate() - (day === 0 ? 6 : day - 1)); // Monday
        startStr    = fmt(mon);
        periodLabel = "This Week";
      } else if (exportPeriod === "month") {
        startStr    = fmt(new Date(today.getFullYear(), today.getMonth(), 1));
        periodLabel = "This Month";
      }

      // ── Step 2: fetch meals for the full range from Django ────────────────
      // ── Step 2: fetch logged-in user email ───────────────────────────────
      const meRes  = await fetch("http://localhost:8000/api/v1/auth/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!meRes.ok) {
        const errData = await meRes.json().catch(() => ({}));
        throw new Error(errData.error || "Could not fetch user information from server.");
      }
      const meData = await meRes.json();
      const userEmail = meData.email;
      if (!userEmail) {
        throw new Error("Could not determine your email address.");
      }

      const emailRes = await fetch("http://localhost:3001/api/send-meal-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userEmail, to: exportEmail, period: exportPeriod }),
      });

      const emailData = await emailRes.json();
      if (!emailRes.ok || !emailData.ok) {
        throw new Error(emailData.message || "Email server returned an error.");
      }

      showToast(`✅ Report sent to ${exportEmail}`);
      setShowExportModal(false);
      setExportEmail("");
      setExportError("");
    } catch (err) {
      console.error("[Export]", err);
      if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError") || err.message.includes("ECONNREFUSED")) {
        setExportError(
          "Cannot reach the Nodemailer email server on port 3001. Start it first with START_EMAIL_SERVER.bat in the project root, then try again."
        );
      } else {
        setExportError(err.message || "Could not send report. Please try again.");
      }
    } finally {
      setIsExporting(false);
    }
  };
  const isValidExportEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(exportEmail);
  const handleFileUpload = async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    setShowOptions(false);
    processImage(file);
  };
  const startCamera = async () => {
    setShowOptions(false);
    setIsCameraActive(true);
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment'
        }
      });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch (err) {
      console.error("Camera error:", err);
      alert("Could not access camera.");
      setIsCameraActive(false);
    }
  };
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraActive(false);
  };
  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      canvas.toBlob(blob => {
        if (blob) {
          const file = new File([blob], "captured-food.jpg", {
            type: "image/jpeg"
          });
          stopCamera();
          processImage(file);
        }
      }, "image/jpeg");
    }
  };
  const processImage = async file => {
    setUploading(true);
    setSwapSuggestion(null);
    const token = localStorage.getItem("token");
    try {
      const formData = new FormData();
      formData.append("image", file);

      // 1. Analyze Food
      const analyzeRes = await fetch("http://localhost:8000/api/v1/food/analyze", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });
      if (!analyzeRes.ok) {
        if (analyzeRes.status === 503) {
          throw new Error("AI is currently overloaded or reached its quota. Please try again in a few minutes.");
        }
        throw new Error("Failed to analyze food. Make sure the photo is clear.");
      }
      const nutritionData = await analyzeRes.json();

      // 1.5. Check for Quota Error BEFORE logging
      if (nutritionData.food_name?.includes("Quota Exceeded")) {
        alert("Daily limit for AI analysis reached. Please try again tomorrow.");
        return;
      }

      // 1.8. Detection Success - Show Quantity Modal OR auto-log
      setCurrentDetection(nutritionData);
      const isLiquid = nutritionData.is_beverage || nutritionData.unit === 'ml';
      if (isLiquid) {
        setQuantityInput(250); // Reset to 250ml for beverages
        setShowQuantityModal(true);
      } else {
        // Automatically log solid foods as 1 whole unit
        await logMealWithData(nutritionData, 1);
      }
    } catch (err) {
      console.error(err);
      alert("Error scanning food. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
  const logMealWithData = async (detectionData, q) => {
    setUploading(true);
    const token = localStorage.getItem("token");
    try {
      // Determine multiplier. If unit is 'ml', AI gave stats per 100ml. So multiplier is q / 100.
      const isLiquidMatch = detectionData.unit === 'ml' || detectionData.is_beverage;
      const multiplier = isLiquidMatch ? q / 100 : q;

      // 2. Add Meal with multiplied values
      const addRes = await fetch("http://localhost:8000/api/v1/meals/add", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          food_name: detectionData.food_name || "Unknown Meal",
          calories: (detectionData.calories || 0) * multiplier,
          protein: (detectionData.protein || 0) * multiplier,
          carbs: (detectionData.carbs || 0) * multiplier,
          fat: (detectionData.fat || 0) * multiplier,
          sugar: (detectionData.sugar || 0) * multiplier,
          fiber: (detectionData.fiber || 0) * multiplier,
          sodium: (detectionData.sodium || 0) * multiplier,
          cholesterol: (detectionData.cholesterol || 0) * multiplier,
          is_processed: detectionData.is_processed || false,
          is_fried: detectionData.is_fried || false,
          contains_refined_flour: detectionData.contains_refined_flour || false,
          is_food: detectionData.is_food ?? true,
          is_beverage: detectionData.is_beverage ?? false,
          quantity: q,
          unit: detectionData.unit || "unit",
          meal_type: ""
        })
      });
      if (!addRes.ok) throw new Error("Failed to log meal");
      const addedMeal = await addRes.json();
      if (addedMeal.swap_suggestion) {
        setSwapSuggestion({
          original: detectionData.food_name,
          healthy: addedMeal.swap_suggestion.healthy_alternative,
          reason: addedMeal.swap_suggestion.reason
        });
      } else {
        fetchTodayData();
      }
      setShowQuantityModal(false);
    } catch (err) {
      console.error(err);
      alert("Error logging meal.");
    } finally {
      setUploading(false);
    }
  };
  const handleSaveManual = async e => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return;
    setIsSavingManual(true);
    try {
      const res = await fetch("http://localhost:8000/api/v1/meals/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(manualEntry)
      });
      if (res.ok) {
        setShowManualLog(false);
        setManualEntry({
          food_name: "",
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          quantity: 1,
          unit: "unit",
          is_beverage: false
        });
        fetchTodayData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingManual(false);
    }
  };
  const confirmLogging = async () => {
    if (!currentDetection) return;
    await logMealWithData(currentDetection, quantityInput || 1);
  };
  const pct = Math.min(100, Math.round((stats?.consumed || 0) / (stats?.goal || 2000) * 100));
  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  return <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
            <Header />
            <main className="flex-1 flex flex-col pt-28 px-4 container mx-auto max-w-6xl pb-20 animate-in fade-in zoom-in-95 duration-500">

                <div className="text-center mb-12 max-w-2xl mx-auto">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Log your meal
                    </h1>
                    <p className="text-muted-foreground text-lg">Instant AI analysis for your nutrition. Scan, track, and optimize every bite.</p>
                </div>

                {/* Top Row: Consumed, Scanner, Burned in 3 columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 items-stretch">
                    {/* Consumed Card */}
                    <div className="bg-card rounded-2xl p-6 flex flex-col justify-center border border-border/50 shadow-sm relative overflow-hidden hover:scale-[1.02] hover:shadow-md transition-all duration-300">
                        <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Calories Consumed</h3>
                        <div className="flex items-baseline gap-2 mb-4">
                            <span className="text-4xl font-extrabold text-foreground">{stats.consumed}</span>
                            <span className="text-lg font-medium text-muted-foreground">kcal</span>
                        </div>
                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden mb-2">
                            <div className="h-full bg-primary rounded-full transition-all" style={{
              width: `${pct}%`
            }} />
                        </div>
                        <p className="text-xs font-medium text-primary">{pct}% of goal</p>
                    </div>

                    {/* AI Scanner Card with Camera Logic */}
                    <div ref={scannerRef} className="bg-card rounded-2xl border border-border/50 shadow-sm relative overflow-hidden group transition-all duration-300 min-h-[220px] flex flex-col">
                        {!isCameraActive ? <div className="h-full p-6 flex flex-col items-center justify-center text-center">
                                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <Maximize className="w-6 h-6" />
                                </div>
                                <h3 className="text-sm font-bold mb-2">AI Food Scanner</h3>
                                <p className="text-[10px] text-muted-foreground mb-4 leading-tight">Identify nutrients from your meal photo</p>

                                <button onClick={() => setShowOptions(true)} disabled={uploading} className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-2 rounded-xl text-xs shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2">
                                    {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                                    {uploading ? "Analyzing..." : "Log Photo"}
                                </button>
                                <button onClick={() => setShowManualLog(true)} disabled={uploading} className="w-full bg-secondary hover:bg-muted text-foreground font-bold py-2 rounded-xl text-[10px] transition-all uppercase tracking-wider flex items-center justify-center gap-2 mt-2">
                                    <Plus className="w-3 h-3" />
                                    Manual Log
                                </button>
                            </div> : <div className="relative h-full w-full">
                                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover rounded-2xl" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                                <button onClick={capturePhoto} className="absolute bottom-4 right-4 w-12 h-12 rounded-full bg-card text-foreground shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-10">
                                    <div className="w-8 h-8 rounded-full border-2 border-foreground/60" />
                                </button>

                                <button onClick={stopCamera} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-muted/70 text-foreground flex items-center justify-center hover:bg-muted transition-all z-10">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>}

                        <AnimatePresence>
                            {showOptions && <motion.div initial={{
              opacity: 0,
              scale: 0.95
            }} animate={{
              opacity: 1,
              scale: 1
            }} exit={{
              opacity: 0,
              scale: 0.95
            }} onClick={() => setShowOptions(false)} className="absolute inset-0 bg-background/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6 gap-4 cursor-pointer">
                                    <button onClick={e => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }} className="w-full bg-card hover:bg-muted border border-border rounded-2xl p-4 flex items-center gap-4 transition-all shadow-sm">
                                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                            <Laptop className="w-6 h-6" />
                                        </div>
                                        <div className="text-left">
                                            <p className="font-bold text-xs">From Computer</p>
                                            <p className="text-[10px] text-muted-foreground">Select existing photo</p>
                                        </div>
                                    </button>

                                    <button onClick={e => {
                e.stopPropagation();
                startCamera();
              }} className="w-full bg-card hover:bg-muted border border-border rounded-2xl p-4 flex items-center gap-4 transition-all shadow-sm">
                                        <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                                            <Camera className="w-6 h-6" />
                                        </div>
                                        <div className="text-left">
                                            <p className="font-bold text-xs">Use Camera</p>
                                            <p className="text-[10px] text-muted-foreground">Take a live photo</p>
                                        </div>
                                    </button>
                                </motion.div>}
                        </AnimatePresence>
                    </div>

                    {/* Water Intake Card */}
                    <div className="bg-primary rounded-2xl p-6 flex flex-col justify-between text-primary-foreground shadow-lg shadow-primary/20 hover:scale-[1.02] hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <GlassWater className="w-6 h-6 text-primary-foreground/80" />
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    aria-label="Decrease water by 250ml"
                                    disabled={waterUpdating || water <= 0}
                                    onClick={() => handleWaterChange(-250)}
                                    className="w-7 h-7 rounded-full bg-primary-foreground/15 hover:bg-primary-foreground/25 disabled:opacity-40 flex items-center justify-center transition-colors"
                                >
                                    <Minus className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Increase water by 250ml"
                                    disabled={waterUpdating || water >= 5000}
                                    onClick={() => handleWaterChange(250)}
                                    className="w-7 h-7 rounded-full bg-primary-foreground/15 hover:bg-primary-foreground/25 disabled:opacity-40 flex items-center justify-center transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-[10px] font-bold text-primary-foreground/60 uppercase tracking-widest mb-1">Water Intake</h3>
                            <div className="flex items-baseline gap-1.5 mb-3">
                                <span className="text-3xl font-extrabold">{water}</span>
                                <span className="text-sm font-medium opacity-80">/ 5000 ml</span>
                            </div>
                            <div className="h-1.5 w-full bg-primary-foreground/20 rounded-full overflow-hidden">
                                <div className="h-full bg-primary-foreground transition-all duration-500" style={{
                width: `${Math.min(100, (water / 5000) * 100)}%`
              }} />
                            </div>
                        </div>
                    </div>
                </div>

                <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />

                {/* Display Swap Suggestion Alert */}
                {swapSuggestion && <div className="bg-primary/10 border border-primary/20 rounded-2xl p-6 mb-8 flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground shrink-0 shadow-sm mt-1">🌿</div>
                        <div>
                            <h3 className="font-extrabold text-lg text-primary tracking-tight">Smart Swap Found!</h3>
                            <p className="text-sm font-medium text-foreground mt-1">
                                Instead of <span className="font-bold border-b border-dashed border-border">{swapSuggestion.original}</span>,
                                try <span className="font-bold text-emerald-600">{swapSuggestion.healthy}</span>.
                            </p>
                            <p className="text-xs text-muted-foreground mt-2 italic">"{swapSuggestion.reason}"</p>
                        </div>
                        <button onClick={() => setSwapSuggestion(null)} className="ml-auto text-muted-foreground hover:text-foreground">✕</button>
                    </div>}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    {/* Left Column: Today's Meals List */}
                    <div className="mb-12">
                        <div className="flex justify-between items-center mb-6 text-center">
                            <h2 className="text-xl font-extrabold uppercase tracking-tight">Recent Meals</h2>
                            <button
                                onClick={() => setShowExportModal(true)}
                                className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-primary border border-primary/30 rounded-full px-3 py-1.5 hover:bg-primary/10 transition-colors"
                            >
                                <Mail className="w-3.5 h-3.5" />
                                Export Meals
                            </button>
                        </div>

                        <div className="space-y-4">
                            {meals.slice(0, 4).map((meal, idx) => <div key={idx} className="bg-card rounded-2xl p-4 flex items-center justify-between border border-transparent hover:border-primary/20 transition-all cursor-pointer shadow-sm">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center text-2xl shadow-sm border border-border/50 shrink-0">🍽️</div>
                                        <div>
                                            <h4 className="font-bold text-foreground capitalize leading-tight">{meal.food_name}</h4>
                                            <p className="text-xs text-muted-foreground mt-0.5 font-medium">{meal.meal_type}</p>
                                            {meal.score != null && <div className="mt-2">
                                                    <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider", meal.score >= 8 ? "bg-emerald-500/10 text-emerald-600" : meal.score >= 5 ? "bg-amber-500/10 text-amber-600" : "bg-red-500/10 text-red-600")}>
                                                        Health Score: {meal.score}/10
                                                    </span>
                                                </div>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <span className="font-bold text-lg">{meal.calories}</span> <span className="text-xs text-muted-foreground font-bold">kcal</span>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDeleteMeal(meal.id); }}
                                            disabled={deletingId === meal.id}
                                            aria-label="Delete meal"
                                            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
                                        >
                                            {deletingId === meal.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>)}
                            {meals.length === 0 && <div className="bg-card/50 rounded-2xl p-6 flex items-center justify-center border border-dashed border-border transition-all">
                                    <div className="flex flex-col items-center gap-4 opacity-50 text-center">
                                        <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center text-2xl shadow-sm">🍪</div>
                                        <div>
                                            <h4 className="font-bold text-foreground italic">No meals logged yet</h4>
                                            <p className="text-xs text-muted-foreground mt-1 italic">Click + to add</p>
                                        </div>
                                    </div>
                                </div>}
                        </div>
                    </div>

                    {/* Right Column: Nutrient Breakdown */}
                    <div>
                        <div className="flex justify-center items-center mb-6 text-center">
                            <h2 className="text-xl font-extrabold uppercase tracking-tight">Nutrient Breakdown</h2>
                        </div>
                        <div className="space-y-6">

                            <div className="bg-card rounded-3xl p-6 border border-border/50 shadow-sm relative overflow-hidden hover:scale-[1.05] hover:shadow-md transition-all duration-300">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="font-bold text-muted-foreground uppercase text-xs tracking-wider">Protein</span>
                                    <span className="text-xl font-bold text-foreground">{Math.round(stats.protein)}g <span className="text-xs text-muted-foreground font-medium">/ 120g</span></span>
                                </div>
                                <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                                    <div className="h-full bg-primary transition-all rounded-full" style={{
                  width: `${Math.min(100, stats.protein / 120 * 100)}%`
                }} />
                                </div>
                            </div>

                            <div className="bg-card rounded-3xl p-6 border border-border/50 shadow-sm relative overflow-hidden hover:scale-[1.05] hover:shadow-md transition-all duration-300">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="font-bold text-muted-foreground uppercase text-xs tracking-wider">Carbs</span>
                                    <span className="text-xl font-bold text-foreground">{Math.round(stats.carbs)}g <span className="text-xs text-muted-foreground font-medium">/ 250g</span></span>
                                </div>
                                <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                                    <div className="h-full bg-accent transition-all rounded-full" style={{
                  width: `${Math.min(100, stats.carbs / 250 * 100)}%`
                }} />
                                </div>
                            </div>

                            <div className="bg-card rounded-3xl p-6 border border-border/50 shadow-sm relative overflow-hidden hover:scale-[1.05] hover:shadow-md transition-all duration-300">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="font-bold text-muted-foreground uppercase text-xs tracking-wider">Fats</span>
                                    <span className="text-xl font-bold text-foreground">{Math.round(stats.fat)}g <span className="text-xs text-muted-foreground font-medium">/ 70g</span></span>
                                </div>
                                <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                                    <div className="h-full bg-secondary transition-all rounded-full" style={{
                  width: `${Math.min(100, stats.fat / 70 * 100)}%`
                }} />
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
                <AnimatePresence>
                    {showQuantityModal && currentDetection && <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                            <motion.div initial={{
            opacity: 0,
            scale: 0.9,
            y: 20
          }} animate={{
            opacity: 1,
            scale: 1,
            y: 0
          }} exit={{
            opacity: 0,
            scale: 0.9,
            y: 20
          }} className="bg-card border border-border/50 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
                                <div className="p-8 text-center">
                                    <div className="w-20 h-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-6">
                                        {currentDetection.is_beverage ? <GlassWater className="w-10 h-10" /> : <Utensils className="w-10 h-10" />}
                                    </div>

                                    <h2 className="text-2xl font-black mb-2 capitalize">{currentDetection.food_name}</h2>
                                    <p className="text-muted-foreground text-sm font-medium mb-8 uppercase tracking-widest">Detection Successful</p>

                                    <div className="bg-muted/30 rounded-2xl p-6 mb-8">
                                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-4">
                                            How much did you {currentDetection.is_beverage ? 'drink' : 'eat'}?
                                        </label>

                                        <div className="flex items-center justify-center gap-6">
                                            <button onClick={() => setQuantityInput(prev => {
                    const step = currentDetection?.is_beverage || currentDetection?.unit === 'ml' ? 50 : 0.5;
                    return Math.max(step, prev - step);
                  })} className="w-12 h-12 rounded-full bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors active:scale-95">
                                                <Minus className="w-5 h-5" />
                                            </button>

                                            <div className="flex flex-col items-center">
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-5xl font-black text-foreground">{quantityInput}</span>
                                                    <span className="text-lg font-bold text-muted-foreground lowercase">{currentDetection.unit || 'unit'}</span>
                                                </div>
                                            </div>

                                            <button onClick={() => setQuantityInput(prev => {
                    const step = currentDetection?.is_beverage || currentDetection?.unit === 'ml' ? 50 : 0.5;
                    return prev + step;
                  })} className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 active:scale-95">
                                                <Plus className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <button onClick={() => {
                  setShowQuantityModal(false);
                  setCurrentDetection(null);
                }} className="py-4 rounded-2xl bg-secondary text-foreground font-bold hover:bg-secondary/80 transition-all uppercase tracking-widest text-[10px]">
                                            Cancel
                                        </button>
                                        <button onClick={confirmLogging} disabled={uploading} className="py-4 rounded-2xl bg-primary text-white font-black hover:opacity-90 transition-all uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 disabled:opacity-50">
                                            {uploading ? "Logging..." : "Log Entry"}
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </div>}
                </AnimatePresence>
                <AnimatePresence>
                    {showManualLog && <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                            <motion.div initial={{
            opacity: 0,
            scale: 0.9,
            y: 20
          }} animate={{
            opacity: 1,
            scale: 1,
            y: 0
          }} exit={{
            opacity: 0,
            scale: 0.9,
            y: 20
          }} className="bg-card border border-border/50 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
                                <form onSubmit={handleSaveManual} className="p-8">
                                    <div className="flex justify-between items-center mb-6">
                                        <h2 className="text-2xl font-black tracking-tight">Manual Log</h2>
                                        <button type="button" onClick={() => setShowManualLog(false)} className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-muted">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1">Food Name</label>
                                            <input type="text" required placeholder="Example: Almonds, Salad, Coffee..." className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" value={manualEntry.food_name} onChange={e => setManualEntry({
                    ...manualEntry,
                    food_name: e.target.value
                  })} />
                                        </div>

                                        <div>
                                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1">Calories (kcal)</label>
                                            <input type="number" required className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" value={manualEntry.calories || ""} onChange={e => setManualEntry({
                    ...manualEntry,
                    calories: Number(e.target.value)
                  })} />
                                        </div>

                                        <div className="grid grid-cols-3 gap-3">
                                            <div>
                                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1">Protein (g)</label>
                                                <input type="number" className="w-full bg-background border border-border rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" value={manualEntry.protein || ""} onChange={e => setManualEntry({
                      ...manualEntry,
                      protein: Number(e.target.value)
                    })} />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1">Carbs (g)</label>
                                                <input type="number" className="w-full bg-background border border-border rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" value={manualEntry.carbs || ""} onChange={e => setManualEntry({
                      ...manualEntry,
                      carbs: Number(e.target.value)
                    })} />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1">Fat (g)</label>
                                                <input type="number" className="w-full bg-background border border-border rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" value={manualEntry.fat || ""} onChange={e => setManualEntry({
                      ...manualEntry,
                      fat: Number(e.target.value)
                    })} />
                                            </div>
                                        </div>

                                        <div className="pt-4 grid grid-cols-2 gap-4">
                                            <button type="button" onClick={() => setShowManualLog(false)} className="px-6 py-3.5 rounded-2xl bg-secondary text-foreground font-bold hover:bg-muted transition-all uppercase tracking-widest text-[10px]">
                                                Cancel
                                            </button>
                                            <button type="submit" disabled={isSavingManual} className="px-6 py-3.5 rounded-2xl bg-primary text-white font-black hover:opacity-90 transition-all uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 flex items-center justify-center gap-2">
                                                {isSavingManual ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Entry"}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </motion.div>
                        </div>}
                </AnimatePresence>
            </main>

            <AnimatePresence>
                {showExportModal && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !isExporting && setShowExportModal(false)} />
                    <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} className="relative bg-card rounded-[2rem] p-6 w-full max-w-sm shadow-2xl border border-border">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold tracking-tight">Export Meals</h3>
                            <button onClick={() => !isExporting && setShowExportModal(false)} className="text-muted-foreground hover:text-foreground">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Time Range</p>
                        <div className="space-y-2 mb-6">
                            {[
                                { value: "today", label: "Today" },
                                { value: "week", label: "This Week" },
                                { value: "month", label: "This Month" }
                            ].map(opt => <label key={opt.value} className={cn("flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors", exportPeriod === opt.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/30")}>
                                    <input type="radio" name="exportPeriod" value={opt.value} checked={exportPeriod === opt.value} onChange={() => setExportPeriod(opt.value)} className="accent-primary" />
                                    <span className="text-sm font-medium">{opt.label}</span>
                                </label>)}
                        </div>

                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1">Email Address</label>
                        <input
                            type="email"
                            placeholder="you@example.com"
                            value={exportEmail}
                            onChange={e => { setExportEmail(e.target.value); setExportError(""); }}
                            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none mb-4"
                        />

                        {exportError && (
                            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-xs text-destructive font-medium leading-relaxed">
                                {exportError}
                            </div>
                        )}

                        <button
                            onClick={handleExportMeals}
                            disabled={!isValidExportEmail || isExporting}
                            className="w-full px-6 py-3.5 rounded-2xl bg-primary text-white font-black hover:opacity-90 transition-all uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Report"}
                        </button>
                    </motion.div>
                </div>}
            </AnimatePresence>

            <Footerdemo />
        </div>;
}
