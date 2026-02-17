from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from django.db import transaction

from cart.models import Cart
from .models import Order, OrderItem


class MyOrdersView(APIView):
    """Users can see only their own orders."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = (
            Order.objects
            .filter(user=request.user)
            .prefetch_related("items__variant__product", "items__variant__size")
            .order_by("-created_at")
        )

        data = []
        for o in orders:
            data.append({
                "id": o.id,
                "status": o.status,
                "phone": o.phone,
                "address": o.address,
                "created_at": o.created_at,
                "items": [
                    {
                        "product": i.variant.product.title,
                        "size": i.variant.size.name,
                        "quantity": i.quantity,
                        "price_at_purchase": str(i.price_at_purchase),
                    }
                    for i in o.items.all()
                ]
            })
        return Response(data)


class AdminAllOrdersView(APIView):
    """Admin can see all orders."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        orders = (
            Order.objects
            .all()
            .prefetch_related("items__variant__product", "items__variant__size")
            .order_by("-created_at")
        )

        data = []
        for o in orders:
            data.append({
                "id": o.id,
                "user_id": o.user_id,
                "status": o.status,
                "phone": o.phone,
                "address": o.address,
                "created_at": o.created_at,
                "items": [
                    {
                        "product": i.variant.product.title,
                        "size": i.variant.size.name,
                        "quantity": i.quantity,
                        "price_at_purchase": str(i.price_at_purchase),
                    }
                    for i in o.items.all()
                ]
            })
        return Response(data)


class AdminUpdateOrderStatusView(APIView):
    """Admin-only: update order status."""
    permission_classes = [IsAdminUser]

    def post(self, request, order_id: int):
        new_status = request.data.get("status")
        allowed = {"pending", "confirmed", "shipped", "delivered", "cancelled"}

        if new_status not in allowed:
            return Response({"detail": f"Invalid status. Allowed: {sorted(allowed)}"}, status=400)

        order = Order.objects.filter(id=order_id).first()
        if not order:
            return Response({"detail": "Order not found"}, status=404)

        order.status = new_status
        order.save(update_fields=["status"])
        return Response({"detail": "Status updated", "order_id": order.id, "status": order.status}, status=200)


class CreateCODOrderView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        phone = request.data.get("phone")
        address = request.data.get("address")

        if not phone or not address:
            return Response({"detail": "phone and address required"}, status=400)

        cart = (
            Cart.objects
            .select_related("user")
            .prefetch_related("items__variant__product", "items__variant__size")
            .filter(user=request.user)
            .first()
        )

        if not cart or not cart.items.exists():
            return Response({"detail": "Cart is empty"}, status=400)

        # Create order first
        order = Order.objects.create(
            user=request.user, phone=phone, address=address)

        # Validate everything before committing stock changes
        # (Lock variant rows to reduce oversell)
        for item in cart.items.all():
            variant = item.variant

            # Prevent ordering inactive products
            if not variant.product.is_active:
                order.delete()
                return Response({"detail": f"Product unavailable: {variant.product.title}"}, status=400)

            if item.quantity <= 0:
                order.delete()
                return Response({"detail": "Invalid cart quantity"}, status=400)

            if item.quantity > variant.stock:
                order.delete()
                return Response({"detail": f"Not enough stock for {variant.product.title} ({variant.size.name}). Only {variant.stock} left."}, status=400)

        # If validation passes, now create items + deduct stock
        # Re-fetch variants with locks to be safer in concurrent ordering
        for item in cart.items.all():
            variant = (
                type(item.variant).objects
                .select_for_update()
                .select_related("product", "size")
                .get(id=item.variant_id)
            )

            price = variant.product.discount_price or variant.product.price

            OrderItem.objects.create(
                order=order,
                variant=variant,
                quantity=item.quantity,
                price_at_purchase=price
            )

            variant.stock -= item.quantity
            variant.save(update_fields=["stock"])

        # Clear cart
        cart.items.all().delete()

        return Response({"detail": "Order placed", "order_id": order.id}, status=201)
