from django.urls import path

from .views import (
    FootballSessionDetailView,
    FootballSessionListCreateView,
    TargetWeightView,
    WeightEntryDetailView,
    WeightEntryListCreateView,
    WorkoutSessionDetailView,
    WorkoutSessionListCreateView,
)

app_name = 'fitness'

urlpatterns = [
    path(
        'weights/',
        WeightEntryListCreateView.as_view(),
        name='weight-list-create',
    ),
    path(
        'weights/<int:pk>/',
        WeightEntryDetailView.as_view(),
        name='weight-detail',
    ),
    path(
        'target-weight/',
        TargetWeightView.as_view(),
        name='target-weight',
    ),
    path(
        'workouts/',
        WorkoutSessionListCreateView.as_view(),
        name='workout-list-create',
    ),
    path(
        'workouts/<int:pk>/',
        WorkoutSessionDetailView.as_view(),
        name='workout-detail',
    ),
    path(
        'football/',
        FootballSessionListCreateView.as_view(),
        name='football-list-create',
    ),
    path(
        'football/<int:pk>/',
        FootballSessionDetailView.as_view(),
        name='football-detail',
    ),
]
