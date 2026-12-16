from rest_framework import serializers

from .models import JournalEntry

REFLECTION_FIELDS = (
    'went_well',
    'could_improve',
    'learned',
    'grateful_for',
    'tomorrow_priority',
)


class JournalEntrySerializer(serializers.ModelSerializer):
    tags = serializers.ListField(
        child=serializers.CharField(max_length=40, trim_whitespace=True),
        required=False,
        default=list,
    )

    class Meta:
        model = JournalEntry
        fields = (
            'id',
            'date',
            'title',
            'content',
            'mood',
            'tags',
            'went_well',
            'could_improve',
            'learned',
            'grateful_for',
            'tomorrow_priority',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_title(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Journal title cannot be blank.')
        return cleaned

    def validate_tags(self, value: list[str]) -> list[str]:
        seen: set[str] = set()
        normalized: list[str] = []
        for raw in value:
            cleaned = raw.strip()
            if not cleaned:
                continue
            lowered = cleaned.lower()
            if lowered in seen:
                continue
            seen.add(lowered)
            normalized.append(cleaned)
        return normalized

    def validate(self, attrs):
        instance = self.instance
        content = attrs.get(
            'content',
            instance.content if instance is not None else '',
        )
        has_content = bool(content.strip())
        has_reflection = any(
            bool(
                attrs.get(
                    field,
                    getattr(instance, field) if instance is not None else '',
                ).strip()
            )
            for field in REFLECTION_FIELDS
        )
        if not has_content and not has_reflection:
            raise serializers.ValidationError(
                'Provide journal content or answer at least one reflection prompt.'
            )
        return attrs
