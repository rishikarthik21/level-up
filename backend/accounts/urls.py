from django.urls import path

from .views import (
    bootstrap_admin_view,
    login_view,
    logout_view,
    me_view,
    register_view,
)

app_name = 'accounts'

urlpatterns = [
    path('register/', register_view, name='register'),
    path('login/', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    path('me/', me_view, name='me'),
    path('bootstrap-admin/', bootstrap_admin_view, name='bootstrap-admin'),
]
