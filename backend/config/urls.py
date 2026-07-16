from django.contrib import admin
from django.urls import include, path, re_path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path("admin/", admin.site.urls),
    re_path(
        r"^api/v1/auth/token/?$",
        TokenObtainPairView.as_view(),
        name="token-obtain",
    ),
    re_path(
        r"^api/v1/auth/token/refresh/?$",
        TokenRefreshView.as_view(),
        name="token-refresh",
    ),
    path("api/v1/", include("apps.orders.urls")),
]
