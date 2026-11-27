# order/views.py
from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from catalog.models import ProductVariant
from .models import Cart, CartItem, Order, OrderItem
from .serializers import CartSerializer, OrderSerializer


class CartAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)

    def post(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)

        variant_id = request.data.get('variant_id')
        quantity = int(request.data.get('quantity', 1))

        if not variant_id:
            return Response({"error": "variant_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        variant = get_object_or_404(ProductVariant, id=variant_id)

        cart_item, created = CartItem.objects.get_or_create(cart=cart, variant=variant)
        if not created:
            cart_item.quantity += quantity
            cart_item.save()
        else:
            cart_item.quantity = quantity
            cart_item.save()

        serializer = CartSerializer(cart)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        item_id = request.data.get("item_id") or request.query_params.get("item_id")
        variant_id = request.data.get("variant_id") or request.query_params.get("variant_id")

        if item_id:
            cart.items.filter(id=item_id).delete()
        elif variant_id:
            cart.items.filter(variant_id=variant_id).delete()
        else:
            cart.items.all().delete()

        serializer = CartSerializer(cart)
        return Response(serializer.data, status=status.HTTP_200_OK)


class CheckoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        shipping_address = request.data.get("shipping_address")
        contact_number = request.data.get("contact_number")
        payment_method = request.data.get("payment_method", "Cash on Delivery (COD)")

        if not shipping_address or not contact_number:
            return Response(
                {"error": "shipping_address and contact_number are required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        variant_id = request.data.get("variant_id")
        quantity = int(request.data.get("quantity", 1))
        is_outside_valley = request.data.get("is_outside_valley", False)
        # NPR 200 inside Kathmandu Valley, NPR 1000 outside Kathmandu Valley
        delivery_fee = Decimal("1000.00") if is_outside_valley else Decimal("200.00")

        # Direct Single-Item Buy Now Flow (Daraz style)
        if variant_id:
            variant = get_object_or_404(
                ProductVariant.objects.select_for_update(), id=variant_id
            )
            if variant.stock_quantity < quantity:
                return Response(
                    {"error": f"Insufficient stock for SKU {variant.sku}"},
                    status=status.HTTP_409_CONFLICT,
                )

            variant.stock_quantity -= quantity
            variant.save(update_fields=["stock_quantity"])

            unit_price = (
                variant.price_override
                if variant.price_override
                else variant.product.base_price
            )
            item_subtotal = unit_price * quantity
            total_amount = item_subtotal + delivery_fee
            order_status = "processing" if ("COD" in payment_method or "Cash" in payment_method) else "pending"

            valley_label = "Outside Kathmandu Valley (NPR 1,000)" if is_outside_valley else "Inside Kathmandu Valley (NPR 200)"
            order = Order.objects.create(
                user=request.user,
                total_amount=total_amount,
                shipping_address=f"{shipping_address} [{valley_label}] [Payment: {payment_method}]",
                contact_number=contact_number,
                status=order_status,
            )

            OrderItem.objects.create(
                order=order,
                variant=variant,
                quantity=quantity,
                price_at_purchase=unit_price,
            )

            return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

        # Full Cart Checkout Flow
        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_items = list(cart.items.select_related("variant__product"))

        if not cart_items:
            return Response(
                {"error": "Your cart is empty"}, status=status.HTTP_400_BAD_REQUEST
            )

        variant_ids = [item.variant_id for item in cart_items]
        locked_variants = {
            v.id: v
            for v in ProductVariant.objects.select_for_update().filter(
                id__in=variant_ids
            )
        }

        total_amount = Decimal("0.00")
        order_items_to_create = []

        for item in cart_items:
            variant = locked_variants[item.variant_id]
            if variant.stock_quantity < item.quantity:
                return Response(
                    {"error": f"Insufficient stock for SKU {variant.sku}"},
                    status=status.HTTP_409_CONFLICT,
                )

            variant.stock_quantity -= item.quantity
            variant.save(update_fields=["stock_quantity"])

            unit_price = (
                variant.price_override
                if variant.price_override
                else variant.product.base_price
            )
            total_amount += unit_price * item.quantity
            order_items_to_create.append(
                {
                    "variant": variant,
                    "quantity": item.quantity,
                    "price_at_purchase": unit_price,
                }
            )

        order_status = "processing" if ("COD" in payment_method or "Cash" in payment_method) else "pending"
        grand_total = total_amount + delivery_fee
        valley_label = "Outside Kathmandu Valley (NPR 1,000)" if is_outside_valley else "Inside Kathmandu Valley (NPR 200)"

        order = Order.objects.create(
            user=request.user,
            total_amount=grand_total,
            shipping_address=f"{shipping_address} [{valley_label}] [Payment: {payment_method}]",
            contact_number=contact_number,
            status=order_status,
        )

        OrderItem.objects.bulk_create(
            [
                OrderItem(
                    order=order,
                    variant=data["variant"],
                    quantity=data["quantity"],
                    price_at_purchase=data["price_at_purchase"],
                )
                for data in order_items_to_create
            ]
        )

        cart.items.all().delete()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderHistoryView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related("items__variant__product")
            .order_by("-created_at")
        )
