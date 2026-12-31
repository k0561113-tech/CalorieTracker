import json
import pytz
from datetime import date, timedelta
from django.utils import timezone

from rest_framework import status, generics, serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.db import models, IntegrityError

from .models import Profile, Meal, DietPlan, WeightLog, MealReminder, SportVideo, WaterLog
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    UserUpdateSerializer,
    ProfileSerializer,
    MealSerializer,
    MealCreateSerializer,
    DietPlanGenerateSerializer,
    DietPlanSerializer,
    WeightLogSerializer,
    WeightLogCreateSerializer,
    MealReminderSerializer,
    SportVideoSerializer,
    ChangePasswordSerializer,
    WaterLogSerializer,
)
from .services.coach_logic import (
    score_meal, get_food_swap_suggestion, 
    get_exercise_to_burn_calories, calculate_weight_projection
)
from .services.ai_service import identify_food_from_image, chat_with_nutritionist
from .services.deterministic_insights import get_deterministic_insight


# -------- Helpers --------
def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {"token": str(refresh.access_token), "refresh": str(refresh)}


from .utils import calculate_bmi, calculate_bmr, activity_multiplier, goal_multiplier


# -------- Auth --------
@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    """POST /api/v1/auth/register - Register new user."""
    try:
        ser = RegisterSerializer(data=request.data)
        if not ser.is_valid():
            return Response(
                {"error": ser.errors}, 
                status=status.HTTP_400_BAD_REQUEST,
                content_type="application/json"
            )
        
        user = ser.save()
        tokens = get_tokens_for_user(user)
        
        # Get user profile
        profile = Profile.objects.filter(user=user).first()
        
        return Response({
            "userId": str(user.id),
            "token": tokens["token"],
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "name": user.first_name,
                "profile": ProfileSerializer(profile).data if profile else {}
            }
        }, status=status.HTTP_201_CREATED, content_type="application/json")
        
    except IntegrityError as e:
        return Response(
            {"error": "A user with this email or username already exists."},
            status=status.HTTP_400_BAD_REQUEST,
            content_type="application/json"
        )
    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content_type="application/json"
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(write_only=True)
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        from rest_framework_simplejwt.exceptions import AuthenticationFailed
        from rest_framework_simplejwt.tokens import RefreshToken
        email = attrs.get("email")
        password = attrs.get("password")
        user = User.objects.filter(email=email).first()
        if not user or not user.check_password(password):
            raise AuthenticationFailed("Invalid email or password")
        refresh = RefreshToken.for_user(user)
        return {
            "token": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserSerializer(user).data,
        }


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        try:
            ser = LoginSerializer(data=request.data)
            ser.is_valid(raise_exception=True)
            
            # Get profile data
            user = User.objects.filter(email=request.data.get('email')).first()
            profile = Profile.objects.filter(user=user).first() if user else None
            
            response_data = ser.validated_data.copy()
            if profile:
                response_data['user']['profile'] = ProfileSerializer(profile).data
            
            return Response(response_data, content_type="application/json")
        except Exception as e:
            return Response(
                {"error": "Invalid email or password", "detail": str(e)}, 
                status=status.HTTP_401_UNAUTHORIZED,
                content_type="application/json"
            )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    """GET /api/v1/auth/me - Current user with profile."""
    profile = Profile.objects.filter(user=request.user).first()
    return Response({
        **UserSerializer(request.user).data,
        "profile": ProfileSerializer(profile).data if profile else {}
    }, content_type="application/json")


# -------- Profile --------
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def profile_view(request):
    """GET/POST /api/v1/user/profile - Get or create/update profile with calculated BMI/BMR/dailyCalories."""
    if request.method == "GET":
        profile = Profile.objects.filter(user=request.user).first()
        base = ProfileSerializer(profile).data if profile else {}
        return Response({**base, **UserSerializer(request.user).data})

    # POST - create or update
    profile, _ = Profile.objects.get_or_create(user=request.user, defaults={})
    data = dict(request.data)
    if "activityLevel" in data:
        data["activity_level"] = data.pop("activityLevel", None)
    if "dietPreference" in data:
        data["diet_preference"] = data.pop("dietPreference", None)

    # Unwrap single-item lists (happens when data arrives as multipart/form QueryDict)
    def unwrap(v):
        return v[0] if isinstance(v, list) and len(v) == 1 else v
    data = {k: unwrap(v) for k, v in data.items()}

    # The User model (name/email) is edited via the same form/endpoint as the
    # Profile body-metrics, so split the incoming payload between the two.
    user_fields = {}
    for key in ("name", "first_name", "last_name", "email"):
        if key in data:
            user_fields[key] = data.pop(key)
    if "name" in user_fields:
        full_name = (user_fields.pop("name") or "").strip()
        parts = full_name.split(" ", 1)
        user_fields["first_name"] = parts[0] if parts else ""
        user_fields["last_name"] = parts[1] if len(parts) > 1 else ""

    if user_fields:
        user_ser = UserUpdateSerializer(request.user, data=user_fields, partial=True)
        if not user_ser.is_valid():
            return Response(user_ser.errors, status=status.HTTP_400_BAD_REQUEST)
        user_ser.save()

    ser = ProfileSerializer(profile, data=data, partial=True)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
    ser.save()

    # Recalculate
    p = profile
    bmi = calculate_bmi(p.weight, p.height) if (p.weight and p.height) else None
    bmr = calculate_bmr(p.weight, p.height, p.age, p.gender) if p.gender else None
    if bmr is not None and p.activity_level:
        daily = bmr * activity_multiplier(p.activity_level) * goal_multiplier(p.goal or "maintain")
    else:
        daily = None

    p.bmi = bmi
    p.bmr = round(bmr, 0) if bmr is not None else None
    p.daily_calories = round(daily, 0) if daily is not None else None
    p.save()

    return Response({
        **ProfileSerializer(p).data,
        **UserSerializer(request.user).data,
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password(request):
    """POST /api/v1/user/change-password - verify current password, then set new one."""
    ser = ChangePasswordSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)

    user = request.user
    if not user.check_password(ser.validated_data["current_password"]):
        return Response(
            {"current_password": "Current password is incorrect."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user.set_password(ser.validated_data["new_password"])
    user.save()
    return Response({"message": "Password updated successfully."})


# -------- Water Tracking --------
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def water_today(request):
    """GET returns today's total; POST {delta_ml: 250 or -250} adjusts it (0-5000ml)."""
    today = timezone.localtime(timezone.now()).date()
    log, _ = WaterLog.objects.get_or_create(user=request.user, date=today, defaults={"amount_ml": 0})

    if request.method == "GET":
        return Response(WaterLogSerializer(log).data)

    try:
        delta = int(request.data.get("delta_ml", 0))
    except (TypeError, ValueError):
        return Response({"error": "delta_ml must be an integer."}, status=status.HTTP_400_BAD_REQUEST)

    if delta not in (250, -250):
        return Response({"error": "delta_ml must be 250 or -250."}, status=status.HTTP_400_BAD_REQUEST)

    new_amount = log.amount_ml + delta
    log.amount_ml = max(0, min(5000, new_amount))
    log.save()
    return Response(WaterLogSerializer(log).data)


# -------- Diet Plan --------
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def diet_generate(request):
    """POST /api/v1/diet/generate - Generate diet plan from dailyCalories and dietPreference."""
    data = dict(request.data)
    if "dailyCalories" in data:
        data["daily_calories"] = data.pop("dailyCalories")
    if "dietPreference" in data:
        data["diet_preference"] = data.pop("dietPreference")
    ser = DietPlanGenerateSerializer(data=data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
    data = ser.validated_data
    cal = data["daily_calories"]
    pref = data.get("diet_preference") or "vegetarian"

    # Simple rule-based plan (hackathon shortcut)
    if pref == "vegetarian":
        breakfast = ["oats", "milk", "banana"]
        lunch = ["rice", "dal", "salad"]
        dinner = ["paneer", "roti"]
        snacks = ["fruit"]
    elif pref == "vegan":
        breakfast = ["oats", "almond milk", "banana"]
        lunch = ["rice", "dal", "salad"]
        dinner = ["tofu", "roti"]
        snacks = ["fruit", "nuts"]
    else:
        breakfast = ["eggs", "toast", "milk"]
        lunch = ["rice", "chicken", "salad"]
        dinner = ["fish", "roti", "vegetables"]
        snacks = ["fruit", "yogurt"]

    plan, _ = DietPlan.objects.update_or_create(
        user=request.user,
        defaults={
            "breakfast": breakfast,
            "lunch": lunch,
            "dinner": dinner,
            "snacks": snacks,
            "daily_calories": cal,
            "diet_preference": pref,
        },
    )
    return Response(DietPlanSerializer(plan).data)


@api_view(["GET", "DELETE"])
@permission_classes([IsAuthenticated])
def diet_current(request):
    """GET /api/v1/diet/current - Get current diet plan.
    DELETE /api/v1/diet/current - Remove the authenticated user's current diet
    plan. Ownership is implicit: DietPlan.user is a OneToOneField, so this can
    only ever act on the requesting user's own plan."""
    plan = DietPlan.objects.filter(user=request.user).first()
    if request.method == "DELETE":
        if not plan:
            return Response(status=status.HTTP_404_NOT_FOUND)
        plan.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    if not plan:
        return Response({}, status=status.HTTP_200_OK)
    return Response(DietPlanSerializer(plan).data)


# -------- Food Analyze (AI Vision) --------
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def food_analyze(request):
    """POST /api/v1/food/analyze - Form-data: image file. Returns food name + nutrition via Gemini."""
    image = request.FILES.get("image")
    if not image:
        return Response({"error": "image required"}, status=status.HTTP_400_BAD_REQUEST)

    # Read bytes and identify using Gemini
    img_bytes = image.read()
    mime = image.content_type or "image/jpeg"
    
    result = identify_food_from_image(img_bytes, mime)
    if result.get("food_name") == "Unknown Food":
        return Response(result, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        
    return Response({
        "food_name": result.get("food_name"),
        "calories": result.get("calories", 0),
        "protein": result.get("protein", 0),
        "carbs": result.get("carbs", 0),
        "fat": result.get("fat", 0),
        "sugar": result.get("sugar", 0),
        "fiber": result.get("fiber", 0),
        "sodium": result.get("sodium", 0),
        "cholesterol": result.get("cholesterol", 0),
        "is_processed": result.get("is_processed", False),
        "is_fried": result.get("is_fried", False),
        "contains_refined_flour": result.get("contains_refined_flour", False),
        "is_food": result.get("is_food", True),
        "is_beverage": True if result.get("is_beverage", False) or "water" in str(result.get("food_name", "")).lower() else False,
        "unit": "ml" if result.get("is_beverage", False) or "water" in str(result.get("food_name", "")).lower() else result.get("unit", "unit")
    })


# -------- Meals --------
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def meals_add(request):
    """POST /api/v1/meals/add - Log a meal."""
    data = dict(request.data)
    if "foodName" in data:
        data["food_name"] = data.pop("foodName")
    if "mealType" in data:
        data["meal_type"] = data.pop("mealType")
    
    # Determine meal type by hour using local time (respecting Asia/Kolkata)
    # Forced Asia/Kolkata time regardless of server settings
    tz_ist = pytz.timezone('Asia/Kolkata')
    now_ist = timezone.now().astimezone(tz_ist)
    current_hour = now_ist.hour
    
    # 5-11 am: breakfast, 11am-4pm: lunch, 4pm-7pm: snack, 7pm-5am: dinner
    inferred_type = "snack"
    if 5 <= current_hour < 11:
        inferred_type = "breakfast"
    elif 11 <= current_hour < 16:
        inferred_type = "lunch"
    elif 16 <= current_hour < 19:
        inferred_type = "snack"
    else:
        inferred_type = "dinner"
        
    # FORCE overwrite if it's currently 'snack' or empty
    # The user specifically mentioned that many items are being logged as 'snack' incorrectly
    is_bev = data.get("is_beverage")
    if is_bev is True or str(is_bev).lower() == 'true':
        data["meal_type"] = "beverage"
    elif data.get("meal_type") in ["snack", "", None]:
        data["meal_type"] = inferred_type
        
    print(f"--- MEAL LOGGING DEBUG (FORCED IST) ---")
    print(f"IST Time: {now_ist}, Hour: {current_hour}")
    print(f"Inferred: {inferred_type}, Final Assigned: {data['meal_type']}")

    ser = MealCreateSerializer(data=data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
        
    # Validated data now includes sugar, is_processed, and is_food
    is_food_item = ser.validated_data.get("is_food", True)
    
    score, reason = score_meal(ser.validated_data)
    swap = get_food_swap_suggestion(ser.validated_data.get("food_name", ""))
    
    if not is_food_item:
        # Return the data so front-end can show result, but don't save to DB
        rs_data = ser.data # Returns validated data as dict
        rs_data["score"] = None
        rs_data["analysis_reason"] = "Not logged (Non-food item)"
        rs_data["swap_suggestion"] = None
        return Response(rs_data, status=status.HTTP_200_OK)

    meal = ser.save(user=request.user, score=score, analysis_reason=reason)
    
    rs_data = MealSerializer(meal).data
    rs_data["swap_suggestion"] = swap
    return Response(rs_data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def meals_today(request):
    """GET /api/v1/meals/today - Today's meals and total calories."""
    date_str = request.query_params.get('date')
    if date_str:
        from datetime import datetime
        try:
            today = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            today = timezone.localtime(timezone.now()).date()
    else:
        today = timezone.localtime(timezone.now()).date()

    meals = Meal.objects.filter(user=request.user, created_at__date=today, is_food=True, is_beverage=False).exclude(meal_type="beverage").order_by('-created_at')
    # Filter beverages for water total calculation
    beverages = Meal.objects.filter(user=request.user, created_at__date=today, is_food=True).filter(
        models.Q(is_beverage=True) | models.Q(meal_type="beverage")
    )
    total_water = sum((m.quantity or 250) if m.unit == 'ml' else 250 for m in beverages)
    
    total = sum(m.calories for m in meals)
    return Response({
        "totalCalories": total,
        "totalWater": total_water,
        "meals": MealSerializer(meals, many=True).data,
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def meals_range(request):
    """GET /api/v1/meals/range?start=YYYY-MM-DD&end=YYYY-MM-DD
    Returns all food meals (no beverages) within the inclusive date range,
    ordered oldest-first — used by the frontend export feature."""
    start_str = request.query_params.get("start")
    end_str   = request.query_params.get("end")

    if not start_str or not end_str:
        return Response(
            {"error": "Both 'start' and 'end' query parameters are required (YYYY-MM-DD)."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    from datetime import datetime as dt_
    try:
        start = dt_.strptime(start_str, "%Y-%m-%d").date()
        end   = dt_.strptime(end_str,   "%Y-%m-%d").date()
    except ValueError:
        return Response(
            {"error": "Invalid date format. Use YYYY-MM-DD."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if end < start:
        return Response({"error": "'end' must be >= 'start'."}, status=status.HTTP_400_BAD_REQUEST)

    meals = (
        Meal.objects
        .filter(
            user=request.user,
            created_at__date__gte=start,
            created_at__date__lte=end,
            is_food=True,
            is_beverage=False,
        )
        .exclude(meal_type="beverage")
        .order_by("created_at")
    )

    return Response({
        "start": str(start),
        "end":   str(end),
        "count": meals.count(),
        "meals": MealSerializer(meals, many=True).data,
    })


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def meal_delete(request, meal_id):
    """DELETE /api/v1/meals/:mealId - Delete a meal."""
    meal = Meal.objects.filter(id=meal_id, user=request.user).first()
    if not meal:
        return Response(status=status.HTTP_404_NOT_FOUND)
    meal.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


class MealExportSerializer(serializers.Serializer):
    period = serializers.ChoiceField(choices=["today", "week", "month"])
    email = serializers.EmailField()


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def meals_export(request):
    """POST /api/v1/meals/export - Email an HTML nutrition report for today/this
    week/this month to the given address."""
    from django.core.mail import EmailMessage
    from django.conf import settings as django_settings

    # --- Guard: reject immediately if SMTP is not configured ---
    if not django_settings.EMAIL_HOST:
        return Response(
            {"message": "Email is not configured on this server. Please set SMTP credentials in backend/.env and restart the server."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    ser = MealExportSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
    period = ser.validated_data["period"]
    to_email = ser.validated_data["email"]

    now = timezone.localtime(timezone.now())
    today = now.date()
    if period == "today":
        start_date = today
        period_label = "Today"
    elif period == "week":
        start_date = today - timedelta(days=today.weekday())  # Monday 00:00 of this week
        period_label = "This Week"
    else:  # month
        start_date = today.replace(day=1)
        period_label = "This Month"

    meals = Meal.objects.filter(
        user=request.user, created_at__date__gte=start_date, created_at__date__lte=today
    ).order_by("created_at")

    totals = {"calories": 0, "protein": 0, "carbs": 0, "fat": 0, "fiber": 0, "sugar": 0, "sodium": 0}
    rows_html = ""
    for m in meals:
        totals["calories"] += m.calories or 0
        totals["protein"] += m.protein or 0
        totals["carbs"] += m.carbs or 0
        totals["fat"] += m.fat or 0
        totals["fiber"] += m.fiber or 0
        totals["sugar"] += m.sugar or 0
        totals["sodium"] += m.sodium or 0
        local_dt = timezone.localtime(m.created_at)
        rows_html += f"""
        <tr>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;">{local_dt.strftime('%b %d, %Y %I:%M %p')}</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-transform:capitalize;">{m.food_name} <span style="color:#9ca3af;font-size:11px;">({m.meal_type})</span></td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">{round(m.calories)} kcal</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">{round(m.protein)}g</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">{round(m.carbs)}g</td>
          <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">{round(m.fat)}g</td>
        </tr>"""

    full_name = f"{request.user.first_name} {request.user.last_name}".strip() or request.user.username
    date_str = today.strftime("%b %d, %Y")

    html_body = f"""
    <div style="font-family: -apple-system, Segoe UI, Roboto, sans-serif; max-width:640px; margin:0 auto; color:#111827;">
      <h1 style="color:#059669;font-size:22px;margin-bottom:4px;">{full_name}'s Meal Report</h1>
      <p style="color:#6b7280;margin-top:0;">Period: <strong>{period_label}</strong> &middot; Generated {date_str}</p>

      <table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:13px;">
        <thead>
          <tr style="background:#f0fdf4;text-align:left;">
            <th style="padding:8px;">Date</th>
            <th style="padding:8px;">Meal</th>
            <th style="padding:8px;text-align:right;">Calories</th>
            <th style="padding:8px;text-align:right;">Protein</th>
            <th style="padding:8px;text-align:right;">Carbs</th>
            <th style="padding:8px;text-align:right;">Fat</th>
          </tr>
        </thead>
        <tbody>
          {rows_html if rows_html else '<tr><td colspan="6" style="padding:16px;text-align:center;color:#9ca3af;">No meals logged in this period.</td></tr>'}
        </tbody>
      </table>

      <div style="margin-top:24px;padding:16px;background:#f0fdf4;border-radius:12px;">
        <h3 style="margin:0 0 8px 0;font-size:14px;color:#059669;">Totals</h3>
        <p style="margin:2px 0;font-size:13px;">Calories: <strong>{round(totals['calories'])} kcal</strong></p>
        <p style="margin:2px 0;font-size:13px;">Protein: <strong>{round(totals['protein'])} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Carbs: <strong>{round(totals['carbs'])} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Fat: <strong>{round(totals['fat'])} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Fiber: <strong>{round(totals['fiber'])} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Sugar: <strong>{round(totals['sugar'])} g</strong></p>
        <p style="margin:2px 0;font-size:13px;">Sodium: <strong>{round(totals['sodium'])} mg</strong></p>
      </div>
      <p style="color:#9ca3af;font-size:11px;margin-top:24px;">Sent from NutriLife.</p>
    </div>
    """

    subject = f"Your Meal Report \u2013 {period_label} \u2013 {date_str}"
    try:
        email = EmailMessage(subject=subject, body=html_body, to=[to_email])
        email.content_subtype = "html"
        email.send(fail_silently=False)
    except Exception as e:
        import traceback
        print("EMAIL SEND FAILED:", traceback.format_exc())
        return Response(
            {"message": f"Failed to send email: {str(e)}. Check SMTP credentials in backend/.env."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    return Response({"message": "Report sent successfully"})


# -------- Calorie Tracking --------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def calories_today(request):
    """GET /api/v1/calories/today - Daily summary: goal, consumed, remaining + macro totals."""
    profile = Profile.objects.filter(user=request.user).first()
    goal = (profile.daily_calories or 2000) if profile else 2000
    date_str = request.query_params.get('date')
    if date_str:
        from datetime import datetime
        try:
            today = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            today = timezone.localtime(timezone.now()).date()
    else:
        today = timezone.localtime(timezone.now()).date()

    meals = Meal.objects.filter(user=request.user, created_at__date=today, is_food=True, is_beverage=False).order_by('-created_at')
    consumed = sum(m.calories for m in meals)
    
    # Calculate water intake (sum quantity for ml/water items)
    all_logs = Meal.objects.filter(user=request.user, created_at__date=today, is_food=True)
    water_logs = all_logs.filter(is_beverage=True)
    # If unit is ml, use quantity. Otherwise ignore for water total? 
    # Let's be smart: if it's a beverage, it counts towards hydration.
    total_water = sum((m.quantity or 250) if m.unit == 'ml' else 250 for m in water_logs) # fallback 250ml for unit-based drinks
    
    protein = sum(m.protein for m in meals)
    carbs = sum(m.carbs for m in meals)
    fat = sum(m.fat for m in meals)
    
    return Response({
        "consumed": consumed,
        "goal": goal,
        "remaining": goal - consumed,
        "impact_percentage": min(100, round((consumed / goal) * 100)) if goal > 0 else 0,
        "protein": protein,
        "carbs": carbs,
        "fat": fat,
        "totalWater": total_water,
        "waterGoal": 3000 # default 3L
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def calories_weekly(request):
    """GET /api/v1/calories/weekly - Last 7 days calories."""
    today = timezone.localtime(timezone.now()).date()
    out = []
    for i in range(7):
        d = today - timedelta(days=i)
        total = sum(
            m.calories for m in Meal.objects.filter(user=request.user, created_at__date=d)
        )
        out.append({"day": d.strftime("%a"), "date": d.isoformat(), "calories": total})
    out.reverse()
    return Response(out)


# -------- Workout --------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def workout_recommendation(request):
    """GET /api/v1/workout/recommendation - Suggestion based on surplus."""
    profile = Profile.objects.filter(user=request.user).first()
    goal = (profile.daily_calories or 2000) if profile else 2000
    today = timezone.localtime(timezone.now()).date()
    meals = Meal.objects.filter(user=request.user, created_at__date=today, is_food=True).order_by('-created_at')
    consumed = sum(m.calories for m in meals)
    
    surplus = consumed - goal
    
    if surplus > 0:
        rec = get_exercise_to_burn_calories(surplus)
        if rec:
            return Response({
                "suggestion": f"{rec['minutes_required']} min of {rec['activity']} to balance your surplus",
                "caloriesBurn": surplus,
                "surplus": surplus
            })
    
    return Response({
        "suggestion": "No surplus to burn off today! Keep it up.",
        "caloriesBurn": 0,
        "surplus": max(0, surplus)
    })


# -------- Insights --------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def insights(request):
    """GET /api/v1/insights - AI generated feedback list."""
    date_str = request.query_params.get('date')
    if date_str:
        from datetime import datetime
        try:
            today = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            today = timezone.localtime(timezone.now()).date()
    else:
        today = timezone.localtime(timezone.now()).date()
    # Get today's stats
    profile = Profile.objects.filter(user=request.user).first()
    goal = (profile.daily_calories or 2000) if profile else 2000
    
    today_meals = Meal.objects.filter(user=request.user, created_at__date=today)
    foods = today_meals.filter(is_food=True, is_beverage=False).exclude(meal_type="beverage")
    consumed = sum(m.calories for m in foods)
    
    beverages = today_meals.filter(models.Q(is_beverage=True) | models.Q(meal_type="beverage"))
    total_water = sum((m.quantity or 250) if m.unit == 'ml' else 250 for m in beverages)
    
    # Create a unique state signature based on exactly calories and hydration
    from .models import Insight
    current_state_signature = f"pattern_{int(consumed)}_{int(total_water)}"
    
    latest_insight = Insight.objects.filter(user=request.user, type__startswith="pattern").order_by('-created_at').first()
    
    should_generate = not latest_insight or latest_insight.type != current_state_signature

    if should_generate:
        # Get exactly 1 latest meal and its calories
        latest_meal = foods.order_by('-created_at').first()
        last_meal_cals = latest_meal.calories if latest_meal else 0
        
        # Determine age
        age = profile.age if profile else 30
        
        # Generate the DETERMINISTIC Insight
        try:
            insight_text = get_deterministic_insight(age, total_water, consumed, goal, last_meal_cals)
            Insight.objects.create(user=request.user, message=insight_text, type=current_state_signature)
        except Exception as e:
            print(f"Deterministic Insight generation failed: {e}")
            if not latest_insight:
                return Response(["Stay hydrated and eat balanced meals!"])

    # Return exactly 1 insight
    insight_to_return = Insight.objects.filter(user=request.user, type__startswith="pattern").order_by('-created_at').first()
    return Response([insight_to_return.message if insight_to_return else "Log a meal to get smart insights!"])


# -------- Progress --------
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def progress_weight(request):
    """GET /api/v1/progress/weight - Weight history and future projection."""
    if request.method == "GET":
        logs = WeightLog.objects.filter(user=request.user).order_by("date")[:90]
        projection = calculate_weight_projection(request.user)
        return Response({
            "logs": [{"date": str(l.date), "weight": l.weight} for l in logs],
            "projection": projection
        })

    ser = WeightLogCreateSerializer(data=request.data)
    if not ser.is_valid():
        return Response(ser.errors, status=status.HTTP_400_BAD_REQUEST)
    today = timezone.now().date()
    obj, _ = WeightLog.objects.update_or_create(
        user=request.user,
        date=today,
        defaults={"weight": ser.validated_data["weight"]},
    )
    
    # Update profile weight automatically
    profile = request.user.profile
    profile.weight = obj.weight
    profile.save()
    
    return Response(WeightLogSerializer(obj).data, status=status.HTTP_201_CREATED)


from rest_framework import viewsets

class MealReminderViewSet(viewsets.ModelViewSet):
    """ViewSet for managing meal reminders."""
    serializer_class = MealReminderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return MealReminder.objects.filter(user=self.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    # Alias user for get_queryset (fix for some versions)
    @property
    def user(self):
        return self.request.user


# -------- Chatbot --------
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def chat_bot(request):
    """POST /api/v1/chat - Chat with AI nutritionist."""
    message = request.data.get("message")
    if not message:
        return Response({"error": "Message is required"}, status=status.HTTP_400_BAD_REQUEST)
        
    reply = chat_with_nutritionist(message)
    return Response({"reply": reply})


# -------- Sport Training --------
@api_view(["GET"])
@permission_classes([AllowAny])
def sport_videos(request):
    """GET /api/v1/sport-videos?sport=cricket&category=batting
    Returns training videos, optionally filtered by sport and/or sub-category.
    Public endpoint (no auth required) since it's just a content library."""
    qs = SportVideo.objects.all()
    sport = request.query_params.get("sport") or request.query_params.get("category")
    sub_category = request.query_params.get("subCategory") or request.query_params.get("sub_category")
    if sport:
        qs = qs.filter(sport=sport.lower())
    if sub_category:
        qs = qs.filter(category=sub_category.lower())
    return Response(SportVideoSerializer(qs, many=True).data)
