from rest_framework import serializers
from .models import Category, Brand, Team, Product, ProductImage, ProductVariant, Size


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "name", "slug"]


class TeamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Team
        fields = ["id", "name", "slug", "team_type"]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image"]


class ProductVariantSerializer(serializers.ModelSerializer):
    size = serializers.StringRelatedField()

    class Meta:
        model = ProductVariant
        fields = ["id", "size", "stock", "sku"]


class ProductListSerializer(serializers.ModelSerializer):
    category = CategorySerializer()
    brand = BrandSerializer(allow_null=True)
    team = TeamSerializer(allow_null=True)

    class Meta:
        model = Product
        fields = ["id", "title", "slug", "price", "discount_price",
                  "thumbnail", "category", "brand", "team", "season", "kit_type"]


class ProductDetailSerializer(serializers.ModelSerializer):
    category = CategorySerializer()
    brand = BrandSerializer(allow_null=True)
    team = TeamSerializer(allow_null=True)
    images = ProductImageSerializer(many=True)
    variants = ProductVariantSerializer(many=True)

    class Meta:
        model = Product
        fields = "__all__"
