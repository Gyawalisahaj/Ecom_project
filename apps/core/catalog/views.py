# catalog/views.py
from django.http import Http404
from rest_framework import viewsets
from .models import Product, ProductReview
from .serializers import ProductSerializer, ProductReviewSerializer
from rest_framework import generics, permissions
from rest_framework.response import Response
from accounts.permissions import IsSeller
from .serializers import SellerProductCreateSerializer


class SellerProductCreateView(generics.CreateAPIView):
    serializer_class = SellerProductCreateSerializer
    permission_classes = [IsSeller]

from rest_framework.pagination import PageNumberPagination


class CatalogPagination(PageNumberPagination):
    page_size = 24
    page_size_query_param = 'page_size'
    max_page_size = 100


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Retrieves the list of active products. 
    ReadOnlyModelViewSet automatically provides 'list' (GET /products/) 
    and 'retrieve' (GET /products/{id}/) actions.
    """
    serializer_class = ProductSerializer
    pagination_class = CatalogPagination

    def get_queryset(self):
        # Acceptance Criteria: Only return products where is_active=True
        # select_related & prefetch_related prevent the "N+1 query problem" 
        # by joining the database tables efficiently in a single query.
        qs = Product.objects.filter(is_active=True)\
            .select_related('category', 'brand')\
            .prefetch_related('variants', 'images', 'reviews__user')\
            .order_by('-created_at')

        cat = self.request.query_params.get('category')
        if cat:
            qs = qs.filter(category__name__iexact=cat)

        brand = self.request.query_params.get('brand')
        if brand:
            qs = qs.filter(brand__name__iexact=brand)

        return qs

    def get_object(self):
        queryset = self.filter_queryset(self.get_queryset())
        lookup = str(self.kwargs.get(self.lookup_field, "")).strip()
        name_param = (self.request.query_params.get("name") or "").strip()

        obj = None
        if lookup.isdigit():
            obj = queryset.filter(pk=int(lookup)).first()
        if not obj and lookup:
            obj = queryset.filter(slug=lookup).first()
        if not obj and name_param:
            obj = queryset.filter(name__iexact=name_param).first() or queryset.filter(name__icontains=name_param).first()
        if not obj and lookup and not lookup.isdigit():
            obj = queryset.filter(name__icontains=lookup).first()

        if not obj:
            raise Http404("Product not found")
        self.check_object_permissions(self.request, obj)
        return obj



class SellerProductManageView(generics.ListCreateAPIView):
    serializer_class = SellerProductCreateSerializer
    permission_classes = [IsSeller]

    def get_queryset(self):
        return Product.objects.all().select_related('brand', 'category').prefetch_related('variants', 'images').order_by('-created_at')

class SellerProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = SellerProductCreateSerializer
    permission_classes = [IsSeller]


class ProductReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductReviewSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        product_id = self.kwargs.get('product_id')
        return ProductReview.objects.filter(product_id=product_id).select_related('user')

    def perform_create(self, serializer):
        product_id = self.kwargs.get('product_id')
        serializer.save(user=self.request.user, product_id=product_id)
