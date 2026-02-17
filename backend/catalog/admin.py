from django.contrib import admin
from .models import Category, Brand, Team, Product, ProductImage, Size, ProductVariant

admin.site.register(Category)
admin.site.register(Brand)
admin.site.register(Team)
admin.site.register(Size)


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ("title",)}
    inlines = [ProductVariantInline, ProductImageInline]
    list_display = ("title", "category", "price", "is_active")
    search_fields = ("title",)
