# NutriLife — AI Nutrition and Fitness Assistant

NutriLife is a full-stack fitness and nutrition web application that helps users track meals, calories, water intake, workout goals, and progress while also offering AI-assisted food analysis and nutrition guidance. The project combines a Django REST API backend with a React + Vite frontend and several supporting services for reminders, reports, and sports training content.

## 1. Project overview

This repository contains:
- A Django backend for authentication, user profiles, meal logging, calorie tracking, diet plans, reminders, workout suggestions, insights, and AI chat.
- A React frontend with modern UI pages for authentication, dashboards, meal logging, profiles, diet planning, workouts, and sport training.
- An Express + Nodemailer email server for exporting meal reports.
- SQLite as the default database and local media storage for profile pictures.

## 2. Main features

- User registration and login with JWT authentication
- Personal profile management with age, height, weight, activity level, goals, and profile photos
- Daily calorie and macro tracking
- Meal logging with manual entry and AI-based image food analysis
- Water tracking and reminder notifications
- Diet plan generation and saved personalized plans
- Workout recommendations based on calorie surplus and goals
- Sport training library with videos grouped by sport and category
- Nutrition chatbot assistant
- Email export of meal reports for today, week, or month

## 3. Technology stack

### Backend
- Python
- Django
- Django REST Framework
- Django REST Framework Simple JWT
- SQLite
- Pillow for image uploads
- Requests and python-dotenv

### Frontend
- React 19
- Vite
- Tailwind CSS
- Radix UI components
- Framer Motion
- Axios
- Lucide icons

### Additional services
- Google Gemini AI integration for image food analysis and chat
- Node.js + Express + Nodemailer for email sending

## 4. Project architecture

- The backend entry point is the Django project in the [backend](backend) folder.
- The API application lives in [api](api).
- The frontend lives in [app](app).
- The root [manage.py](manage.py) runs Django commands.
- The [email-server.js](email-server.js) script runs the email relay service.

## 5. How the app works

1. User registers or logs in.
2. Profile metrics and goals are stored on the backend.
3. The user logs meals manually or by uploading an image.
4. The backend calculates nutrition metrics and returns daily summaries.
5. The dashboard and profile pages display progress and insights.
6. The diet, workouts, and training pages help the user plan and act on the data.

## 6. Setup and run instructions

### Python environment

```bash
python -m venv .venv
source .venv/bin/activate   # Linux/macOS
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000
```

### Frontend

```bash
cd app
npm install
npm run dev
```

### Email server

```bash
node email-server.js
```

### Optional demo data

```bash
python manage.py seed_sport_videos
python manage.py seed_full_data --users 20 --days 30 --no-confirm
```

## 7. Default URLs and ports

- Django backend: http://localhost:8000
- Vite frontend: http://localhost:5173
- Email server: http://localhost:3001

## 8. Main API endpoints

The backend exposes these important routes under /api/v1/:

- Auth: /auth/register, /auth/login, /auth/me
- Profile: /user/profile, /user/change-password
- Water: /water/today
- Diet: /diet/generate, /diet/current
- Food analysis: /food/analyze
- Meals: /meals/add, /meals/today, /meals/range, /meals/export, /meals/<id>
- Calories: /calories/today, /calories/weekly
- Workouts: /workout/recommendation
- Sport videos: /sport-videos
- Insights: /insights
- Progress: /progress/weight
- Meal reminders: /meal-reminders
- Chatbot: /chat

## 9. File-by-file explanation

### Root-level files

- [README.md](README.md): Project documentation and file reference.
- [manage.py](manage.py): Django management entry point used to run migrations, start the server, and execute management commands.
- [requirements.txt](requirements.txt): Python dependencies for the backend.
- [package.json](package.json): Node dependencies used by the email server.
- [package-lock.json](package-lock.json): Lockfile for the root Node dependencies.
- [db.sqlite3](db.sqlite3): Local SQLite database used by the project.
- [email-server.js](email-server.js): Express-based email relay service for exporting nutrition reports.
- [email.env](email.env): Environment file for email configuration and SMTP credentials.

### Backend project files

- [backend/__init__.py](backend/__init__.py): Marks the backend package.
- [backend/asgi.py](backend/asgi.py): ASGI entry point for async Django deployment.
- [backend/settings.py](backend/settings.py): Main Django settings, installed apps, database config, media settings, JWT config, CORS, and email settings.
- [backend/urls.py](backend/urls.py): Root URL routing for the project.
- [backend/wsgi.py](backend/wsgi.py): WSGI entry point for deployment.
- [backend/.env.example](backend/.env.example): Example environment variables for backend configuration.

### API app files

- [api/__init__.py](api/__init__.py): Marks the API app.
- [api/admin.py](api/admin.py): Admin registration for Django models.
- [api/apps.py](api/apps.py): API app configuration.
- [api/models.py](api/models.py): Database schema for profiles, meals, diet plans, weight logs, water logs, reminders, insights, swaps, exercises, and sport videos.
- [api/serializers.py](api/serializers.py): DRF serializers used for validation and response formatting.
- [api/utils.py](api/utils.py): Helper functions for BMI, BMR, calorie budgets, and activity/goal multipliers.
- [api/views.py](api/views.py): Main API logic for authentication, profiles, diet, meals, calories, workouts, insights, reminders, and chatbot support.
- [api/urls.py](api/urls.py): URL routing for all API endpoints.
- [api/tests.py](api/tests.py): Basic test module for the API app.

### API services

- [api/services/ai_service.py](api/services/ai_service.py): Integrates with Google Gemini for image-based food recognition and nutrition chat.
- [api/services/coach_logic.py](api/services/coach_logic.py): Deterministic health scoring, food swap suggestions, workout recommendations, and weight projection logic.
- [api/services/deterministic_insights.py](api/services/deterministic_insights.py): Rule-based insight generation that works without AI calls.

### API management commands

- [api/management/commands/seed_full_data.py](api/management/commands/seed_full_data.py): Seeds realistic fake data for users, meals, weight history, water logs, and reminders.
- [api/management/commands/seed_sport_videos.py](api/management/commands/seed_sport_videos.py): Seeds the sport training video library with verified video links.

### API migrations

- [api/migrations/0001_initial.py](api/migrations/0001_initial.py): Initial database schema.
- [api/migrations/0002_mealreminder.py](api/migrations/0002_mealreminder.py): Adds meal reminders model.
- [api/migrations/0003_exercisebalance_foodswap_meal_analysis_reason_and_more.py](api/migrations/0003_exercisebalance_foodswap_meal_analysis_reason_and_more.py): Adds exercise balance, food swaps, and extra meal analysis fields.
- [api/migrations/0004_meal_sugar.py](api/migrations/0004_meal_sugar.py): Adds sugar field to meals.
- [api/migrations/0005_meal_contains_refined_flour_meal_is_fried.py](api/migrations/0005_meal_contains_refined_flour_meal_is_fried.py): Adds refined-flour and fried flags.
- [api/migrations/0006_meal_cholesterol_meal_fiber_meal_sodium.py](api/migrations/0006_meal_cholesterol_meal_fiber_meal_sodium.py): Adds cholesterol, fiber, and sodium nutrition fields.
- [api/migrations/0007_meal_is_processed.py](api/migrations/0007_meal_is_processed.py): Adds processed-food flag.
- [api/migrations/0008_meal_is_food.py](api/migrations/0008_meal_is_food.py): Adds is_food flag.
- [api/migrations/0009_meal_is_beverage_meal_quantity_meal_unit.py](api/migrations/0009_meal_is_beverage_meal_quantity_meal_unit.py): Adds beverage handling and quantity/unit fields.
- [api/migrations/0010_alter_meal_meal_type.py](api/migrations/0010_alter_meal_meal_type.py): Adjusts meal type field settings.
- [api/migrations/0011_sportvideo.py](api/migrations/0011_sportvideo.py): Adds sport training video table.
- [api/migrations/0012_profile_profile_picture_waterlog.py](api/migrations/0012_profile_profile_picture_waterlog.py): Adds profile picture and water log support.

### Frontend root files

- [app/package.json](app/package.json): Frontend dependencies and scripts.
- [app/vite.config.js](app/vite.config.js): Vite configuration.
- [app/tailwind.config.js](app/tailwind.config.js): Tailwind styling configuration.
- [app/postcss.config.js](app/postcss.config.js): PostCSS configuration.
- [app/components.json](app/components.json): UI component configuration for the shadcn-inspired component system.
- [app/index.html](app/index.html): HTML shell and theme initialization script.
- [app/eslint.config.js](app/eslint.config.js): ESLint rules for the frontend.
- [app/.gitignore](app/.gitignore): Frontend git ignore rules.

### Frontend source entry files

- [app/src/main.jsx](app/src/main.jsx): React root bootstrapper.
- [app/src/Router.jsx](app/src/Router.jsx): Application routing and providers.
- [app/src/App.jsx](app/src/App.jsx): Landing page with hero, sections, and footer.
- [app/src/App.css](app/src/App.css): Additional styling used by the app.
- [app/src/index.css](app/src/index.css): Global styles, theme tokens, and utility classes.

### Frontend pages

- [app/src/pages/About.jsx](app/src/pages/About.jsx): About page with app and team information.
- [app/src/pages/Auth.jsx](app/src/pages/Auth.jsx): Login and signup experience with multi-step onboarding.
- [app/src/pages/Dashboard.jsx](app/src/pages/Dashboard.jsx): Main personalized dashboard for daily calories, meals, reminders, and insights.
- [app/src/pages/DietPlan.jsx](app/src/pages/DietPlan.jsx): Diet planning experience with quiz-based recommendations and saved meal plans.
- [app/src/pages/MealLogger.jsx](app/src/pages/MealLogger.jsx): Meal logging page with manual logging, image upload, camera capture, water tracking, and export.
- [app/src/pages/Profile.jsx](app/src/pages/Profile.jsx): Profile overview page with user details and daily metrics.
- [app/src/pages/SportDetail.jsx](app/src/pages/SportDetail.jsx): Sport-specific training page that loads videos from the backend.
- [app/src/pages/SportTraining.jsx](app/src/pages/SportTraining.jsx): Main sport training landing page.
- [app/src/pages/Workouts.jsx](app/src/pages/Workouts.jsx): Workout discovery page with recommendations based on profile and consumption data.

### Frontend context and hooks

- [app/src/context/ThemeContext.jsx](app/src/context/ThemeContext.jsx): Theme provider for light/dark switching.
- [app/src/hooks/useMealReminderAlarm.js](app/src/hooks/useMealReminderAlarm.js): Background reminder hook using browser notifications and the Web Audio API.

### Frontend data files

- [app/src/data/dietPlans.js](app/src/data/dietPlans.js): Static diet plan data used by the diet planner.
- [app/src/data/quotes.js](app/src/data/quotes.js): Quote content used by the landing sections.
- [app/src/data/sports.js](app/src/data/sports.js): Static sport categories and metadata for the training experience.
- [app/src/data/workouts.js](app/src/data/workouts.js): Workout library data for the fitness page.

### Frontend UI component library

- [app/src/components/ui/accordion.jsx](app/src/components/ui/accordion.jsx): Accordion component.
- [app/src/components/ui/activity-card.jsx](app/src/components/ui/activity-card.jsx): Card for displaying progress metrics.
- [app/src/components/ui/avatar.jsx](app/src/components/ui/avatar.jsx): Avatar component.
- [app/src/components/ui/badge.jsx](app/src/components/ui/badge.jsx): Badge component.
- [app/src/components/ui/button.jsx](app/src/components/ui/button.jsx): Reusable button styles.
- [app/src/components/ui/card.jsx](app/src/components/ui/card.jsx): Card wrapper component.
- [app/src/components/ui/chatbot.jsx](app/src/components/ui/chatbot.jsx): Floating nutrition assistant chat widget.
- [app/src/components/ui/dialog.jsx](app/src/components/ui/dialog.jsx): Modal dialog wrapper.
- [app/src/components/ui/edit-profile-modal.jsx](app/src/components/ui/edit-profile-modal.jsx): Profile editing modal.
- [app/src/components/ui/faq-5.jsx](app/src/components/ui/faq-5.jsx): FAQ section component.
- [app/src/components/ui/header-2.jsx](app/src/components/ui/header-2.jsx): Main navigation header.
- [app/src/components/ui/input.jsx](app/src/components/ui/input.jsx): Input field component.
- [app/src/components/ui/label.jsx](app/src/components/ui/label.jsx): Label component.
- [app/src/components/ui/menu-toggle-icon.jsx](app/src/components/ui/menu-toggle-icon.jsx): Menu toggle icon for mobile navigation.
- [app/src/components/ui/navigation-menu.jsx](app/src/components/ui/navigation-menu.jsx): Navigation menu component.
- [app/src/components/ui/profile-card.jsx](app/src/components/ui/profile-card.jsx): User profile summary card.
- [app/src/components/ui/sheet.jsx](app/src/components/ui/sheet.jsx): Sheet / drawer component.
- [app/src/components/ui/switch.jsx](app/src/components/ui/switch.jsx): Toggle switch component.
- [app/src/components/ui/tabs.jsx](app/src/components/ui/tabs.jsx): Tabs component.
- [app/src/components/ui/tabs-like-bookmark.jsx](app/src/components/ui/tabs-like-bookmark.jsx): Bookmark-style tab variation.
- [app/src/components/ui/textarea.jsx](app/src/components/ui/textarea.jsx): Textarea component.
- [app/src/components/ui/toast.jsx](app/src/components/ui/toast.jsx): Toast notification system.
- [app/src/components/ui/tooltip.jsx](app/src/components/ui/tooltip.jsx): Tooltip component.
- [app/src/components/ui/use-scroll.js](app/src/components/ui/use-scroll.js): Scroll interaction helper.
- [app/src/components/ui/welcome-banner.jsx](app/src/components/ui/welcome-banner.jsx): Welcome banner displayed on the dashboard.

### Frontend block and section components

- [app/src/components/blocks/about-sections.jsx](app/src/components/blocks/about-sections.jsx): About page blocks.
- [app/src/components/blocks/cta-banner.jsx](app/src/components/blocks/cta-banner.jsx): Call-to-action banner section.
- [app/src/components/blocks/footer-section.jsx](app/src/components/blocks/footer-section.jsx): Footer component.
- [app/src/components/blocks/hero-3.jsx](app/src/components/blocks/hero-3.jsx): Hero section for the landing page.
- [app/src/components/blocks/home-sections.jsx](app/src/components/blocks/home-sections.jsx): Reusable landing page sections such as features, stats, testimonials, and newsletter.
- [app/src/components/blocks/shadcnblocks-com-navbar1.jsx](app/src/components/blocks/shadcnblocks-com-navbar1.jsx): Navbar block used by the UI.

### Sport training components

- [app/src/components/sport-training/CategoryTabs.jsx](app/src/components/sport-training/CategoryTabs.jsx): Category switching UI for sports videos.
- [app/src/components/sport-training/SportCard.jsx](app/src/components/sport-training/SportCard.jsx): Card for each sport in the sports training hub.
- [app/src/components/sport-training/VideoEmbed.jsx](app/src/components/sport-training/VideoEmbed.jsx): Embeds a YouTube or training video player.
- [app/src/components/sport-training/VideoList.jsx](app/src/components/sport-training/VideoList.jsx): Renders the list of sport training videos.

### Frontend utilities and scripts

- [app/src/lib/utils.js](app/src/lib/utils.js): Utility helpers such as class merging and style composition.
- [app/scripts/check_workout_links.mjs](app/scripts/check_workout_links.mjs): Script to validate workout links in the data files.

### Static assets and public files

- [app/public/reminder-sw.js](app/public/reminder-sw.js): Service worker used for reminder notifications.
- [app/public/vite.svg](app/public/vite.svg): Default Vite logo asset.
- [app/public/team/README.md](app/public/team/README.md): Notes about the team images.
- [app/public/team/aagam.jpeg](app/public/team/aagam.jpeg): Team photo asset.
- [app/public/team/dhruvi.jpeg](app/public/team/dhruvi.jpeg): Team photo asset.
- [app/public/team/khushbu.jpeg](app/public/team/khushbu.jpeg): Team photo asset.
- [app/src/assets/react.svg](app/src/assets/react.svg): Default React logo asset.
- [media/profile_pics](media/profile_pics): Folder for uploaded profile pictures.

## 10. Notes and practical tips

- The app is currently designed for local development and uses SQLite.
- The AI food analysis feature depends on Gemini credentials and may fall back to a safe default if unavailable.
- The email report export requires SMTP configuration or an active email server.
- The sport training section is backed by seeded database records and can be expanded through Django admin.

## 11. Suggested next steps

- Add production-grade deployment config for Django and Vite.
- Move from SQLite to PostgreSQL.
- Add automated tests and CI/CD.
- Replace hard-coded localhost URLs with environment-based configuration.
- Improve the AI service reliability and add fallback handling for offline scenarios.
