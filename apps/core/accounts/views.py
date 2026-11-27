# accounts/views.py
from django.contrib.auth import get_user_model
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    CustomTokenObtainPairSerializer,
    UserRegistrationSerializer,
    UserSerializer,
)

User = get_user_model()


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class UserRegistrationView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class BecomeSellerView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        agreed = request.data.get("seller_agreed", False)
        if not agreed:
            return Response(
                {"error": "You must agree to the 5% platform fee deduction to become a seller."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        user.is_seller = True
        user.save(update_fields=["is_seller"])

        return Response(
            {
                "status": "success",
                "message": "Congratulations! You are now a registered seller on BuyIt Nepal.",
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )
