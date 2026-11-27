# accounts/urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    BecomeSellerView,
    CustomTokenObtainPairView,
    UserProfileView,
    UserRegistrationView,
)

urlpatterns = [
    # Customer Registration (Buyer by default, or Seller if agreed)
    path('register/', UserRegistrationView.as_view(), name='user_register'),

    # JWT Login & Token Management
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Profile & Role Switch / Upgrade
    path('me/', UserProfileView.as_view(), name='user_profile'),
    path('become-seller/', BecomeSellerView.as_view(), name='become_seller'),
]
