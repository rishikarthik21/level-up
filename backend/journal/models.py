from django.conf import settings
from django.contrib.postgres.fields import ArrayField
from django.core.exceptions import ValidationError
from django.db import models


class JournalMood(models.TextChoices):
    FOCUSED = 'Focused', 'Focused'
    ENERGIZED = 'Energized', 'Energized'
    CALM = 'Calm', 'Calm'
    TIRED = 'Tired', 'Tired'
    STRESSED = 'Stressed', 'Stressed'


class JournalEntry(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='journal_entries',
    )
    date = models.DateField()
    title = models.CharField(max_length=120)
    content = models.TextField(blank=True, default='')
    mood = models.CharField(
        max_length=20,
        choices=JournalMood.choices,
        null=True,
        blank=True,
    )
    tags = ArrayField(
        models.CharField(max_length=40),
        default=list,
        blank=True,
    )
    went_well = models.TextField(blank=True, default='')
    could_improve = models.TextField(blank=True, default='')
    learned = models.TextField(blank=True, default='')
    grateful_for = models.TextField(blank=True, default='')
    tomorrow_priority = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', '-updated_at']
        verbose_name_plural = 'journal entries'
        indexes = [
            models.Index(fields=['user', 'date']),
            models.Index(fields=['user', 'mood']),
        ]

    def clean(self) -> None:
        super().clean()
        has_body = bool(self.content.strip())
        has_reflection = any(
            field.strip()
            for field in (
                self.went_well,
                self.could_improve,
                self.learned,
                self.grateful_for,
                self.tomorrow_priority,
            )
        )
        if not has_body and not has_reflection:
            raise ValidationError(
                'Provide journal content or answer at least one reflection prompt.'
            )

    def __str__(self) -> str:
        return f'{self.title} ({self.date})'
