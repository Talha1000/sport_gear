from rest_framework import generics
from django_filters.rest_framework import FilterSet, filters
from .models import Category, Product
from .serializers import CategorySerializer, ProductListSerializer, ProductDetailSerializer


class ProductFilter(FilterSet):
    category = filters.CharFilter(field_name="category__slug")
    team = filters.CharFilter(field_name="team__slug")
    brand = filters.CharFilter(field_name="brand__slug")
    kit_type = filters.CharFilter(field_name="kit_type")
    season = filters.CharFilter(field_name="season")
    min_price = filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = filters.NumberFilter(field_name="price", lookup_expr="lte")

    class Meta:
        model = Product
        fields = []


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer


class ProductListView(generics.ListAPIView):
    queryset = Product.objects.filter(is_active=True).select_related(
        "category", "brand", "team").prefetch_related("variants", "images")
    serializer_class = ProductListSerializer
    filterset_class = ProductFilter
    search_fields = ["title", "description"]
    ordering_fields = ["price", "created_at"]
    ordering = ["-created_at"]


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.filter(is_active=True).select_related(
        "category", "brand", "team").prefetch_related("variants", "images")
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"
