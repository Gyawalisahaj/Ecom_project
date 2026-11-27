# accounts/serializers.py
from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "first_name", "last_name", "phone_number", "is_seller", "is_staff")
        read_only_fields = ("id", "email", "is_staff")


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, style={"input_type": "password"}, min_length=8)
    is_seller = serializers.BooleanField(required=False, default=False)
    seller_agreed = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = User
        fields = ("id", "email", "first_name", "last_name", "phone_number", "password", "is_seller", "seller_agreed")
        read_only_fields = ("id",)

    def validate(self, attrs):
        if attrs.get("is_seller") and not attrs.get("seller_agreed"):
            raise serializers.ValidationError(
                {"seller_agreed": "You must agree to the 5% platform fee deduction to register as a seller."}
            )
        return attrs

    def create(self, validated_data):
        is_seller = validated_data.get("is_seller", False)
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
            phone_number=validated_data.get("phone_number", ""),
            is_seller=is_seller,
        )
        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = {
            "id": self.user.id,
            "email": self.user.email,
            "first_name": self.user.first_name,
            "last_name": self.user.last_name,
            "is_seller": self.user.is_seller,
        }
        return data

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["email"] = user.email
        token["first_name"] = user.first_name
        token["is_seller"] = user.is_seller
        return token
