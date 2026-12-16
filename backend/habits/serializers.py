from rest_framework import serializers

from .models import Habit, HabitCompletion


class HabitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Habit
        fields = (
            'id',
            'name',
            'description',
            'category',
            'tag',
            'duration_label',
            'frequency',
            'target',
            'is_active',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_name(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Habit name cannot be blank.')
        return cleaned

    def validate_tag(self, value: str) -> str:
        return value.strip()


class HabitCompletionSerializer(serializers.ModelSerializer):
    habit_name = serializers.CharField(source='habit.name', read_only=True)

    class Meta:
        model = HabitCompletion
        fields = (
            'id',
            'habit',
            'habit_name',
            'date',
            'completed',
            'created_at',
            'updated_at',
        )
        read_only_fields = (
            'id',
            'habit',
            'habit_name',
            'created_at',
            'updated_at',
        )


class HabitCompletionUpsertSerializer(serializers.Serializer):
    date = serializers.DateField()
    completed = serializers.BooleanField(default=True)
