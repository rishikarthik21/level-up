from django.urls import path

from .views import (
    StudySessionDetailView,
    StudySessionListCreateView,
    SubjectDetailView,
    SubjectListCreateView,
)

app_name = 'learning'

urlpatterns = [
    path('subjects/', SubjectListCreateView.as_view(), name='subject-list-create'),
    path(
        'subjects/<int:pk>/',
        SubjectDetailView.as_view(),
        name='subject-detail',
    ),
    path(
        'sessions/',
        StudySessionListCreateView.as_view(),
        name='session-list-create',
    ),
    path(
        'sessions/<int:pk>/',
        StudySessionDetailView.as_view(),
        name='session-detail',
    ),
]
