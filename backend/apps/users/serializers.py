from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from apps.users.models import UserProfile, UserRole


User = get_user_model()


class EmailOrUsernameTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        username_or_email = attrs.get(self.username_field)
        password = attrs.get("password")

        if username_or_email and "@" in username_or_email:
            user = User.objects.filter(email__iexact=username_or_email).first()
            if user:
                attrs[self.username_field] = user.get_username()

        data = super().validate(attrs)
        user = authenticate(
            request=self.context.get("request"),
            username=attrs.get(self.username_field),
            password=password,
        )
        if user:
            data["user"] = UserSerializer(user).data
        return data


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ["role", "employee_number", "area", "position", "is_active_profile"]


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    role = serializers.ChoiceField(choices=UserRole.choices, required=False)
    employee_number = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    area = serializers.CharField(required=False, allow_blank=True)
    position = serializers.CharField(required=False, allow_blank=True)
    is_active_profile = serializers.BooleanField(required=False)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "password",
            "is_active",
            "role",
            "employee_number",
            "area",
            "position",
            "is_active_profile",
            "date_joined",
        ]
        read_only_fields = ["id", "date_joined", "full_name"]

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username

    def validate_employee_number(self, value):
        if value in {None, ""}:
            return None
        return value.strip()

    def to_representation(self, instance):
        data = super().to_representation(instance)
        profile = getattr(instance, "profile", None)
        data["role"] = profile.role if profile else UserRole.EMPLEADO
        data["employee_number"] = profile.employee_number if profile else ""
        data["area"] = profile.area if profile else ""
        data["position"] = profile.position if profile else ""
        data["is_active_profile"] = profile.is_active_profile if profile else True
        return data

    def create(self, validated_data):
        profile_data = {
            "role": validated_data.pop("role", UserRole.EMPLEADO),
            "employee_number": validated_data.pop("employee_number", None) or None,
            "area": validated_data.pop("area", ""),
            "position": validated_data.pop("position", ""),
            "is_active_profile": validated_data.pop("is_active_profile", True),
        }
        password = validated_data.pop("password", None)
        user = User(**validated_data)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        if profile_data["role"] == UserRole.ADMIN:
            user.is_staff = True
            user.is_superuser = True
        user.save()
        UserProfile.objects.update_or_create(user=user, defaults=profile_data)
        user._state.fields_cache.pop("profile", None)
        return user

    def update(self, instance, validated_data):
        profile_fields = ["role", "employee_number", "area", "position", "is_active_profile"]
        profile_data = {}
        for field in profile_fields:
            if field not in validated_data:
                continue
            value = validated_data.pop(field)
            profile_data[field] = value or None if field == "employee_number" else value
        password = validated_data.pop("password", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        if profile_data.get("role") == UserRole.ADMIN:
            instance.is_staff = True
            instance.is_superuser = True
        instance.save()
        if profile_data:
            UserProfile.objects.update_or_create(user=instance, defaults=profile_data)
            instance._state.fields_cache.pop("profile", None)
        return instance
