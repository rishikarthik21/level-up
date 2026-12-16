from django.urls import path

from .views import (
    HabitCompletionHistoryListView,
    HabitCompletionToggleView,
    HabitDetailView,
    HabitListCreateView,
)

app_name = 'habits'

urlpatterns = [
    path('', HabitListCreateView.as_view(), name='habit-list-create'),
    path(
        'completions/',
        HabitCompletionHistoryListView.as_view(),
        name='completion-history',
    ),
    path('<int:pk>/', HabitDetailView.as_view(), name='habit-detail'),
    path(
        '<int:pk>/completions/',
        HabitCompletionToggleView.as_view(),
        name='habit-completions',
    ),
]
