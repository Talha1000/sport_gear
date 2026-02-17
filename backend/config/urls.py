from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView


def home(request):
    return JsonResponse({
        "status": "ok",
        "message": "Sports Gear API is running"
    })


urlpatterns = [
    path("", home),

    path("admin/", admin.site.urls),

    path("api/auth/", include("accounts.urls")),
    path("api/categories/", include("catalog.category_urls")),
    path("api/products/", include("catalog.product_urls")),
    path("api/cart/", include("cart.urls")),
    path("api/orders/", include("orders.urls")),

    # OpenAPI schema + docs
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"),
         name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL,
                          document_root=settings.MEDIA_ROOT)
