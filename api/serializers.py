import re
from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import Profile, Meal, DietPlan, WeightLog, MealReminder, SportVideo, WaterLog

# ---- Shared regex validators (age & weight) ----
# Age: 1-2 digit whole number, 1-100 inclusive.
AGE_REGEX = re.compile(r"^(?:[1-9]|[1-9][0-9]|100)$")
# Weight (kg): 20-250, integer or decimal.
WEIGHT_REGEX = re.compile(
    r"^(?:2[0-9]|[3-9][0-9]|1[0-9]{2}|2[0-4][0-9]|250)(?:\.[0-9]+)?$"
)


def validate_age_str(value):
    """Validates a raw age string/number against AGE_REGEX; raises ValidationError."""
    if value in (None, ""):
        return value
    if not AGE_REGEX.match(str(value).strip()):
        raise serializers.ValidationError("Age must be a whole number between 1 and 100.")
    return value


def validate_weight_str(value):
    """Validates a raw weight string/number (kg) against WEIGHT_REGEX."""
    if value in (None, ""):
        return value
    if not WEIGHT_REGEX.match(str(value).strip()):
        raise serializers.ValidationError("Weight must be a number between 20 and 250 kg.")
    return value


# ---- Auth ----

class RegisterSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    last_name  = serializers.CharField(write_only=True, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_password(self, value):
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError("Password must contain at least one uppercase letter.")
        if not re.search(r'[a-z]', value):
            raise serializers.ValidationError("Password must contain at least one lowercase letter.")
        if not re.search(r'\d', value):
            raise serializers.ValidationError("Password must contain at least one number.")
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', value):
            raise serializers.ValidationError("Password must contain at least one special character.")
        return value

    age            = serializers.CharField(write_only=True, required=False, validators=[validate_age_str])
    height         = serializers.FloatField(write_only=True, required=False)
    weight         = serializers.CharField(write_only=True, required=False, validators=[validate_weight_str])
    gender         = serializers.ChoiceField(choices=Profile.GENDER_CHOICES, write_only=True, required=False)
    activity_level = serializers.ChoiceField(choices=Profile.ACTIVITY_LEVELS, write_only=True, required=False)
    goal           = serializers.ChoiceField(choices=Profile.GOAL_CHOICES, write_only=True, required=False)

    class Meta:
        model  = User
        fields = (
            "id", "username", "email", "password",
            "first_name", "last_name",
            "age", "height", "weight", "gender", "activity_level", "goal"
        )
        extra_kwargs = {
            "username": {"required": False},
        }

    def validate_email(self, value):
        if value and User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def create(self, validated_data):
        from .utils import calculate_daily_calories, calculate_bmi, calculate_bmr

        first_name     = validated_data.pop("first_name", "") or ""
        last_name      = validated_data.pop("last_name", "")  or ""
        email          = validated_data.pop("email")
        # auto-generate unique username from email if not provided
        base_username  = validated_data.pop("username", None) or email.split("@")[0]
        password       = validated_data.pop("password")

        # Body metrics (age/weight arrive as validated regex-checked strings)
        age            = validated_data.pop("age", None)
        age            = int(age) if age not in (None, "") else None
        height         = validated_data.pop("height", None)
        weight         = validated_data.pop("weight", None)
        weight         = float(weight) if weight not in (None, "") else None
        gender         = validated_data.pop("gender", "male")
        activity_level = validated_data.pop("activity_level", "moderate")
        goal           = validated_data.pop("goal", "maintain")

        # Ensure username is unique
        username = base_username
        counter  = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}_{counter}"
            counter += 1

        user = User.objects.create_user(
            username   = username,
            email      = email,
            password   = password,
            first_name = first_name,
            last_name  = last_name,
        )

        # Calculate budget
        daily_calories = calculate_daily_calories(weight, height, age, gender, activity_level, goal)
        bmi            = calculate_bmi(weight, height)
        bmr            = calculate_bmr(weight, height, age, gender)

        Profile.objects.create(
            user           = user,
            age            = age,
            height         = height,
            weight         = weight,
            gender         = gender,
            activity_level = activity_level,
            goal           = goal,
            daily_calories = daily_calories,
            bmi            = round(bmi, 2) if bmi else None,
            bmr            = round(bmr, 0) if bmr else None,
        )

        return user


class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    def get_name(self, obj):
        full = f"{obj.first_name} {obj.last_name}".strip()
        return full if full else obj.username

    class Meta:
        model = User
        fields = ("id", "username", "email", "name", "first_name", "last_name", "date_joined")


class UserUpdateSerializer(serializers.ModelSerializer):
    """Used by POST /api/v1/user/profile to update the User's own name/email
    (kept separate from ProfileSerializer, which only covers body-metric fields)."""
    class Meta:
        model = User
        fields = ("first_name", "last_name", "email")

    def validate_email(self, value):
        if value and User.objects.exclude(pk=self.instance.pk).filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value


# ---- Profile ----
class ProfileSerializer(serializers.ModelSerializer):
    profile_picture = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Profile
        fields = (
            "age", "height", "weight", "gender", "activity_level",
            "goal", "diet_preference", "bmi", "bmr", "daily_calories",
            "profile_picture",
        )
        read_only_fields = ("bmi", "bmr", "daily_calories")

    def validate_age(self, value):
        validate_age_str(value)
        return value

    def validate_weight(self, value):
        validate_weight_str(value)
        return value

    def validate_profile_picture(self, value):
        if value is None:
            return value
        if value.content_type not in ("image/jpeg", "image/jpg", "image/png"):
            raise serializers.ValidationError("Only JPEG and PNG images are allowed.")
        if value.size > 2 * 1024 * 1024:
            raise serializers.ValidationError("Image must be 2MB or smaller.")
        return value


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    def validate_new_password(self, value):
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError("New password must contain at least one uppercase letter.")
        if not re.search(r'\d', value):
            raise serializers.ValidationError("New password must contain at least one number.")
        return value

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return attrs


# ---- Water ----
class WaterLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = WaterLog
        fields = ("date", "amount_ml")


# ---- Meals ----
class MealSerializer(serializers.ModelSerializer):
    class Meta:
        model = Meal
        fields = ("id", "food_name", "calories", "protein", "carbs", "fat", "sugar", "fiber", "sodium", "cholesterol", "is_fried", "contains_refined_flour", "is_food", "is_beverage", "quantity", "unit", "meal_type", "score", "analysis_reason", "created_at")
        read_only_fields = ("id", "created_at", "score", "analysis_reason")


class MealCreateSerializer(serializers.ModelSerializer):
    is_processed = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = Meal
        fields = ("food_name", "calories", "protein", "carbs", "fat", "sugar", "fiber", "sodium", "cholesterol", "is_fried", "contains_refined_flour", "meal_type", "is_processed", "is_food", "is_beverage", "quantity", "unit")


# ---- Diet Plan ----
class DietPlanGenerateSerializer(serializers.Serializer):
    daily_calories = serializers.FloatField()
    diet_preference = serializers.CharField(required=False, default="vegetarian")


class DietPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = DietPlan
        fields = ("breakfast", "lunch", "dinner", "snacks", "daily_calories", "diet_preference")


# ---- Progress ----
class WeightLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeightLog
        fields = ("id", "weight", "date", "created_at")


class WeightLogCreateSerializer(serializers.Serializer):
    weight = serializers.FloatField()


class MealReminderSerializer(serializers.ModelSerializer):
    class Meta:
        model = MealReminder
        fields = ("id", "meal_type", "reminder_time", "is_active", "created_at")
        read_only_fields = ("id", "created_at")


# ---- Sport Training ----
class SportVideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = SportVideo
        fields = ("id", "sport", "category", "title", "description", "video_url", "thumbnail", "order")

