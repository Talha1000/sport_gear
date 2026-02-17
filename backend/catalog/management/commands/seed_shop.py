from django.core.management.base import BaseCommand
from django.utils.text import slugify
from catalog.models import Category, Brand, Team, Size, Product, ProductVariant


class Command(BaseCommand):
    help = "Seed sample data for Sports Gear shop"

    def handle(self, *args, **options):
        # Categories
        cat, _ = Category.objects.get_or_create(
            slug="football-jerseys",
            defaults={"name": "Football Jerseys", "is_active": True},
        )

        # Sizes
        for s in ["S", "M", "L", "XL"]:
            Size.objects.get_or_create(name=s)

        # Brands
        adidas, _ = Brand.objects.get_or_create(
            slug="adidas", defaults={"name": "Adidas"})
        nike, _ = Brand.objects.get_or_create(
            slug="nike", defaults={"name": "Nike"})

        # Teams
        rm, _ = Team.objects.get_or_create(
            slug="real-madrid", defaults={"name": "Real Madrid", "team_type": "club"})
        barca, _ = Team.objects.get_or_create(slug="barcelona", defaults={
                                              "name": "Barcelona", "team_type": "club"})
        arg, _ = Team.objects.get_or_create(slug="argentina", defaults={
                                            "name": "Argentina", "team_type": "country"})

        products = [
            {"title": "Real Madrid Home Jersey 2024/25", "brand": adidas,
                "team": rm, "season": "2024/25", "kit_type": "home", "price": 3490},
            {"title": "Barcelona Away Jersey 2024/25", "brand": nike, "team": barca,
                "season": "2024/25", "kit_type": "away", "price": 3290},
            {"title": "Argentina Home Jersey 2024", "brand": adidas,
                "team": arg, "season": "2024", "kit_type": "home", "price": 2990},
        ]

        size_map = {s.name: s for s in Size.objects.all()}

        created_count = 0
        for p in products:
            title_for_slug = p["title"].replace("/", "-")
            slug = slugify(title_for_slug)

            product, created = Product.objects.get_or_create(
                slug=slug,
                defaults={
                    "category": cat,
                    "brand": p["brand"],
                    "team": p["team"],
                    "title": p["title"],
                    "description": "Premium quality jersey. Suitable for fans and casual wear.",
                    "price": p["price"],
                    "season": p["season"],
                    "kit_type": p["kit_type"],
                    "is_active": True,
                },
            )
            if created:
                created_count += 1

            # Variants + stock
            for size_name, stock in [("S", 10), ("M", 15), ("L", 12), ("XL", 8)]:
                ProductVariant.objects.get_or_create(
                    product=product,
                    size=size_map[size_name],
                    defaults={"stock": stock,
                              "sku": f"{product.slug}-{size_name}".upper()},
                )

        self.stdout.write(self.style.SUCCESS(
            f"Seed complete. New products created: {created_count}"))
