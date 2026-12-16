from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import Q


class HabitCategory(models.TextChoices):
    FITNESS = 'Fitness', 'Fitness'
    LEARNING = 'Learning', 'Learning'
    JOURNAL = 'Journal', 'Journal'
    PRODUCTIVITY = 'Productivity', 'Productivity'


class HabitFrequency(models.TextChoices):
    DAILY = 'daily', 'Daily'
    WEEKLY = 'weekly', 'Weekly'


class Habit(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='habits',
    )
    name = models.CharField(max_length=80)
    description = models.TextField(blank=True, default='')
    category = models.CharField(
        max_length=20,
        choices=HabitCategory.choices,
        default=HabitCategory.LEARNING,
    )
    tag = models.CharField(max_length=24, blank=True, default='')
    duration_label = models.CharField(max_length=24, blank=True, default='')
    frequency = models.CharField(
        max_length=16,
        choices=HabitFrequency.choices,
        default=HabitFrequency.DAILY,
    )
    target = models.PositiveSmallIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['created_at', 'id']
        indexes = [
            models.Index(fields=['user', 'is_active']),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(target__gte=1),
                name='habit_target_gte_1',
            ),
        ]

    def __str__(self) -> str:
        return f'{self.name} ({self.category})'


class HabitCompletion(models.Model):
    habit = models.ForeignKey(
        Habit,
        on_delete=models.CASCADE,
        related_name='completions',
    )
    date = models.DateField()
    completed = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', 'habit_id']
        indexes = [
            models.Index(fields=['habit', 'date']),
            models.Index(fields=['date']),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=['habit', 'date'],
                name='unique_habit_completion_per_date',
            ),
        ]

    def __str__(self) -> str:
        status = 'done' if self.completed else 'incomplete'
        return f'{self.habit.name} on {self.date} ({status})'
