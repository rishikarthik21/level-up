from decimal import Decimal

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q
from django.db.models.functions import Lower


class SubjectAccentColor(models.TextChoices):
    INDIGO = 'indigo', 'Indigo'
    VIOLET = 'violet', 'Violet'
    SKY = 'sky', 'Sky'
    EMERALD = 'emerald', 'Emerald'


class Subject(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='learning_subjects',
    )
    name = models.CharField(max_length=50)
    description = models.TextField(blank=True, default='')
    accent_color = models.CharField(
        max_length=16,
        choices=SubjectAccentColor.choices,
        default=SubjectAccentColor.INDIGO,
    )
    weekly_goal_hours = models.DecimalField(
        max_digits=4,
        decimal_places=1,
        validators=[
            MinValueValidator(Decimal('0.5')),
            MaxValueValidator(Decimal('100.0')),
        ],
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
            models.UniqueConstraint(
                Lower('name'),
                'user',
                name='unique_subject_name_ci_per_user',
            ),
            models.CheckConstraint(
                condition=Q(weekly_goal_hours__gt=0),
                name='subject_weekly_goal_positive',
            ),
        ]

    def __str__(self) -> str:
        return self.name


class StudySession(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='study_sessions',
    )
    subject = models.ForeignKey(
        Subject,
        on_delete=models.CASCADE,
        related_name='study_sessions',
    )
    topic = models.CharField(max_length=100)
    date = models.DateField()
    duration_minutes = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(1440)],
    )
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', '-created_at']
        indexes = [
            models.Index(fields=['user', 'date']),
            models.Index(fields=['subject', 'date']),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(duration_minutes__gte=1),
                name='study_duration_gte_1',
            ),
        ]

    def __str__(self) -> str:
        return f'{self.subject.name}: {self.topic} ({self.duration_minutes}m)'
