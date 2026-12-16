from decimal import Decimal

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q


class WeightEntry(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='weight_entries',
    )
    date = models.DateField()
    weight_kg = models.DecimalField(
        max_digits=5,
        decimal_places=1,
        validators=[
            MinValueValidator(Decimal('20.0')),
            MaxValueValidator(Decimal('400.0')),
        ],
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', '-created_at']
        verbose_name_plural = 'weight entries'
        indexes = [
            models.Index(fields=['user', 'date']),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(weight_kg__gt=0),
                name='weight_entry_positive',
            ),
        ]

    def __str__(self) -> str:
        return f'{self.weight_kg} kg on {self.date}'


class TargetWeight(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='target_weight',
    )
    target_weight_kg = models.DecimalField(
        max_digits=5,
        decimal_places=1,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal('20.0')),
            MaxValueValidator(Decimal('400.0')),
        ],
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=Q(target_weight_kg__isnull=True)
                | Q(target_weight_kg__gt=0),
                name='target_weight_positive_or_null',
            ),
        ]

    def __str__(self) -> str:
        return f'{self.user}: target {self.target_weight_kg or "unset"}'


class WorkoutSession(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='workout_sessions',
    )
    date = models.DateField()
    workout_type = models.CharField(max_length=40)
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', '-created_at']
        indexes = [
            models.Index(fields=['user', 'date']),
        ]

    def __str__(self) -> str:
        return f'{self.workout_type} on {self.date}'


class WorkoutExercise(models.Model):
    session = models.ForeignKey(
        WorkoutSession,
        on_delete=models.CASCADE,
        related_name='exercises',
    )
    name = models.CharField(max_length=60)
    sets = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(50)],
    )
    reps = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(500)],
    )
    weight_kg = models.DecimalField(
        max_digits=6,
        decimal_places=1,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal('0.0')),
            MaxValueValidator(Decimal('1000.0')),
        ],
    )
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ['order', 'id']
        indexes = [
            models.Index(fields=['session', 'order']),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(sets__gte=1) & Q(reps__gte=1),
                name='workout_exercise_sets_reps_gte_1',
            ),
        ]

    def __str__(self) -> str:
        weight = f'{self.weight_kg} kg' if self.weight_kg is not None else 'BW'
        return f'{self.name} ({self.sets}x{self.reps} @ {weight})'


class FootballSession(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='football_sessions',
    )
    date = models.DateField()
    duration_minutes = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(600)],
    )
    session_type = models.CharField(max_length=40)
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', '-created_at']
        indexes = [
            models.Index(fields=['user', 'date']),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(duration_minutes__gte=1),
                name='football_duration_gte_1',
            ),
        ]

    def __str__(self) -> str:
        return f'{self.session_type} ({self.duration_minutes}m) on {self.date}'
