from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.db import transaction

from .models import Cart, CartItem
from catalog.models import ProductVariant
from .serializers import CartSerializer
from .constants import MAX_QTY_PER_ITEM, MAX_CART_ITEMS


def _get_int(value, default=1):
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        return Response(CartSerializer(cart).data)


class AddToCartView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        variant_id = request.data.get("variant_id")
        qty = _get_int(request.data.get("quantity", 1), default=1)

        if not variant_id:
            return Response({"detail": "variant_id required"}, status=400)

        if qty <= 0:
            return Response({"detail": "quantity must be >= 1"}, status=400)

        if qty > MAX_QTY_PER_ITEM:
            return Response({"detail": f"Max quantity per item is {MAX_QTY_PER_ITEM}"}, status=400)

        # Lock variant row to avoid oversell race conditions
        variant = (
            ProductVariant.objects
            .select_for_update()
            .select_related("product", "size")
            .filter(id=variant_id)
            .first()
        )
        if not variant:
            return Response({"detail": "Variant not found"}, status=404)

        product = variant.product
        if not product.is_active:
            return Response({"detail": "This product is not available"}, status=400)

        if variant.stock <= 0:
            return Response({"detail": "Out of stock"}, status=400)

        cart, _ = Cart.objects.get_or_create(user=request.user)

        # cart item count limit (unique variants)
        current_unique_items = cart.items.count()
        item = CartItem.objects.filter(cart=cart, variant=variant).first()
        if not item and current_unique_items >= MAX_CART_ITEMS:
            return Response({"detail": f"Cart item limit reached ({MAX_CART_ITEMS})"}, status=400)

        if item:
            new_qty = item.quantity + qty
        else:
            new_qty = qty

        if new_qty > MAX_QTY_PER_ITEM:
            return Response({"detail": f"Max quantity per item is {MAX_QTY_PER_ITEM}"}, status=400)

        if new_qty > variant.stock:
            return Response({"detail": f"Only {variant.stock} left in stock"}, status=400)

        if item:
            item.quantity = new_qty
            item.save()
        else:
            CartItem.objects.create(
                cart=cart, variant=variant, quantity=new_qty)

        return Response({"detail": "Added to cart"}, status=200)


class UpdateCartItemQtyView(APIView):
    """
    Body:
      { "item_id": 123, "quantity": 2 }
    """
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        item_id = request.data.get("item_id")
        qty = _get_int(request.data.get("quantity"), default=None)

        if not item_id:
            return Response({"detail": "item_id required"}, status=400)
        if qty is None:
            return Response({"detail": "quantity required"}, status=400)

        if qty <= 0:
            # Treat <=0 as remove
            CartItem.objects.filter(
                id=item_id, cart__user=request.user).delete()
            return Response({"detail": "Removed"}, status=200)

        if qty > MAX_QTY_PER_ITEM:
            return Response({"detail": f"Max quantity per item is {MAX_QTY_PER_ITEM}"}, status=400)

        item = (
            CartItem.objects
            .select_for_update()
            .select_related("variant__product", "variant__size")
            .filter(id=item_id, cart__user=request.user)
            .first()
        )
        if not item:
            return Response({"detail": "Cart item not found"}, status=404)

        variant = item.variant
        product = variant.product

        if not product.is_active:
            # If product is disabled, remove it from cart
            item.delete()
            return Response({"detail": "Product unavailable; removed from cart"}, status=400)

        if qty > variant.stock:
            return Response({"detail": f"Only {variant.stock} left in stock"}, status=400)

        item.quantity = qty
        item.save()
        return Response({"detail": "Quantity updated"}, status=200)


class RemoveFromCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        item_id = request.data.get("item_id")
        if not item_id:
            return Response({"detail": "item_id required"}, status=400)

        deleted, _ = CartItem.objects.filter(
            id=item_id, cart__user=request.user).delete()
        if deleted == 0:
            return Response({"detail": "Cart item not found"}, status=404)

        return Response({"detail": "Removed"}, status=200)
