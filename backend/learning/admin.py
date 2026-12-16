from django.contrib import admin

from .models import StudySession, Subject


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'accent_color', 'weekly_goal_hours', 'is_active')
    list_filter = ('accent_color', 'is_active')
    search_fields = ('name', 'user__username')


@admin.register(StudySession)
class StudySessionAdmin(admin.ModelAdmin):
    list_display = ('topic', 'subject', 'user', 'date', 'duration_minutes')
    list_filter = ('date', 'subject')
    search_fields = ('topic', 'notes', 'subject__name')
