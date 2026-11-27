# order/serializers.py
from rest_framework import serializers
from .models import Cart, CartItem, Order, OrderItem


class CartItemSerializer(serializers.ModelSerializer):
    variant_sku = serializers.CharField(source='variant.sku', read_only=True)
    product_name = serializers.CharField(source='variant.product.name', read_only=True)
    unit_price = serializers.SerializerMethodField()
    total_price = serializers.SerializerMethodField()
    thumbnail = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'variant', 'variant_sku', 'product_name', 'unit_price', 'total_price', 'thumbnail', 'quantity']

    def get_unit_price(self, obj):
        variant = obj.variant
        price = variant.price_override if variant.price_override else variant.product.base_price
        return float(price)

    def get_total_price(self, obj):
        return self.get_unit_price(obj) * obj.quantity

    def get_thumbnail(self, obj):
        img = obj.variant.product.images.filter(is_primary=True).first() or obj.variant.product.images.first()
        return img.url if img else None


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'items', 'total_items', 'total_amount', 'created_at']

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def get_total_amount(self, obj):
        total = 0.0
        for item in obj.items.select_related('variant__product'):
            v = item.variant
            price = v.price_override if v.price_override else v.product.base_price
            total += float(price) * item.quantity
        return round(total, 2)


class OrderItemSerializer(serializers.ModelSerializer):
    variant_sku = serializers.CharField(source='variant.sku', read_only=True)
    product_name = serializers.CharField(source='variant.product.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'variant_sku', 'product_name', 'quantity', 'price_at_purchase']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'total_amount', 'status', 'shipping_address', 'contact_number', 'items', 'created_at']
