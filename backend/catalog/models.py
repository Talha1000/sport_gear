from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class Brand(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)

    def __str__(self):
        return self.name


class Team(models.Model):
    TEAM_TYPES = (
        ("club", "Club"),
        ("country", "Country"),
    )
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)
    team_type = models.CharField(
        max_length=20, choices=TEAM_TYPES, default="club")

    def __str__(self):
        return self.name


class Product(models.Model):
    KIT_TYPES = (
        ("home", "Home"),
        ("away", "Away"),
        ("third", "Third"),
        ("training", "Training"),
    )

    category = models.ForeignKey(
        Category, on_delete=models.PROTECT, related_name="products")
    brand = models.ForeignKey(
        Brand, on_delete=models.SET_NULL, null=True, blank=True)
    team = models.ForeignKey(
        Team, on_delete=models.SET_NULL, null=True, blank=True)

    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)

    price = models.DecimalField(max_digits=10, decimal_places=2)
    discount_price = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True)

    season = models.CharField(max_length=20, blank=True)      # e.g. 2024/25
    kit_type = models.CharField(max_length=20, choices=KIT_TYPES, blank=True)

    thumbnail = models.ImageField(
        upload_to="products/thumbnails/", null=True, blank=True)

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class ProductImage(models.Model):
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="products/gallery/")


class Size(models.Model):
    name = models.CharField(max_length=10, unique=True)  # S, M, L, XL...

    def __str__(self):
        return self.name


class ProductVariant(models.Model):
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="variants")
    size = models.ForeignKey(Size, on_delete=models.PROTECT)
    stock = models.PositiveIntegerField(default=0)
    sku = models.CharField(max_length=80, blank=True)

    class Meta:
        unique_together = ("product", "size")
