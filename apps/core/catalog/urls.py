
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ProductViewSet,
    SellerProductManageView,
    SellerProductDetailView,
    ProductReviewListCreateView,
)

router = DefaultRouter()
router.register(r"products", ProductViewSet, basename="product")

urlpatterns = [
    path("products/<int:product_id>/reviews/", ProductReviewListCreateView.as_view(), name="product_reviews"),
    path("seller/products/", SellerProductManageView.as_view(), name="seller_manage_products"),
    path("seller/products/<int:pk>/", SellerProductDetailView.as_view(), name="seller_detail_product"),
    path("", include(router.urls)),
]