from django.contrib import admin
from django.urls import include, path

from .views import health_check

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health-check'),
    path('api/accounts/', include('accounts.urls')),
    path('api/habits/', include('habits.urls')),
    path('api/fitness/', include('fitness.urls')),
    path('api/learning/', include('learning.urls')),
    path('api/journal/', include('journal.urls')),
]
