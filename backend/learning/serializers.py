from rest_framework import serializers

from .models import StudySession, Subject


class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = (
            'id',
            'name',
            'description',
            'accent_color',
            'weekly_goal_hours',
            'is_active',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_name(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Subject name cannot be blank.')

        request = self.context.get('request')
        if request and request.user and request.user.is_authenticated:
            qs = Subject.objects.filter(
                user=request.user,
                name__iexact=cleaned,
            )
            if self.instance is not None:
                qs = qs.exclude(pk=self.instance.pk)
            if qs.exists():
                raise serializers.ValidationError(
                    'You already have a subject with this name.'
                )

        return cleaned


class StudySessionSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_accent_color = serializers.CharField(
        source='subject.accent_color',
        read_only=True,
    )

    class Meta:
        model = StudySession
        fields = (
            'id',
            'subject',
            'subject_name',
            'subject_accent_color',
            'topic',
            'date',
            'duration_minutes',
            'notes',
            'created_at',
            'updated_at',
        )
        read_only_fields = (
            'id',
            'subject_name',
            'subject_accent_color',
            'created_at',
            'updated_at',
        )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request and request.user and request.user.is_authenticated:
            self.fields['subject'].queryset = Subject.objects.filter(
                user=request.user
            )
        else:
            self.fields['subject'].queryset = Subject.objects.none()

    def validate_topic(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Topic studied cannot be blank.')
        return cleaned

    def validate_subject(self, value: Subject) -> Subject:
        request = self.context.get('request')
        if request and value.user_id != request.user.id:
            raise serializers.ValidationError(
                'You do not have permission to log sessions for this subject.'
            )
        return value
