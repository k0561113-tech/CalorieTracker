import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./components/ui/toast";
import App from "./App";
import { DashboardPage } from "./pages/Dashboard";
import { MealLoggerPage } from "./pages/MealLogger";
import { DietPlanPage } from "./pages/DietPlan";
import { ProfilePage } from "./pages/Profile";
import { AuthPage } from "./pages/Auth";
import { AboutPage } from "./pages/About";
import { WorkoutsPage } from "./pages/Workouts";
import { SportTrainingPage } from "./pages/SportTraining";
import { SportDetailPage } from "./pages/SportDetail";
import { Chatbot } from "./components/ui/chatbot";
import { useMealReminderAlarm } from "./hooks/useMealReminderAlarm";
export function AppRouter() {
  useMealReminderAlarm();
  return <ThemeProvider>
            <ToastProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<App />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/meals" element={<MealLoggerPage />} />
                    <Route path="/diet" element={<DietPlanPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/login" element={<AuthPage />} />
                    <Route path="/signup" element={<AuthPage />} />
                    <Route path="/workouts" element={<WorkoutsPage />} />
                    <Route path="/workouts/sport-training" element={<SportTrainingPage />} />
                    <Route path="/workouts/sport-training/:sport" element={<SportDetailPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                <Chatbot />
            </BrowserRouter>
            </ToastProvider>
        </ThemeProvider>;
}
