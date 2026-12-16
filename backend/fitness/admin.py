from django.contrib import admin

from .models import (
    FootballSession,
    TargetWeight,
    WeightEntry,
    WorkoutExercise,
    WorkoutSession,
)


@admin.register(WeightEntry)
class WeightEntryAdmin(admin.ModelAdmin):
    list_display = ('user', 'date', 'weight_kg')
    list_filter = ('date',)


@admin.register(TargetWeight)
class TargetWeightAdmin(admin.ModelAdmin):
    list_display = ('user', 'target_weight_kg', 'updated_at')


class WorkoutExerciseInline(admin.TabularInline):
    model = WorkoutExercise
    extra = 0


@admin.register(WorkoutSession)
class WorkoutSessionAdmin(admin.ModelAdmin):
    list_display = ('workout_type', 'user', 'date')
    list_filter = ('date', 'workout_type')
    inlines = [WorkoutExerciseInline]


@admin.register(FootballSession)
class FootballSessionAdmin(admin.ModelAdmin):
    list_display = ('session_type', 'user', 'date', 'duration_minutes')
    list_filter = ('date', 'session_type')
