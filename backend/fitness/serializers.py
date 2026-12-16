from django.db import transaction
from rest_framework import serializers

from .models import (
    FootballSession,
    TargetWeight,
    WeightEntry,
    WorkoutExercise,
    WorkoutSession,
)


class WeightEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = WeightEntry
        fields = ('id', 'date', 'weight_kg', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class TargetWeightSerializer(serializers.ModelSerializer):
    class Meta:
        model = TargetWeight
        fields = ('target_weight_kg', 'updated_at')
        read_only_fields = ('updated_at',)


class WorkoutExerciseSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkoutExercise
        fields = ('id', 'name', 'sets', 'reps', 'weight_kg', 'order')
        read_only_fields = ('id',)

    def validate_name(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Exercise name cannot be blank.')
        return cleaned


class WorkoutSessionSerializer(serializers.ModelSerializer):
    exercises = WorkoutExerciseSerializer(many=True)

    class Meta:
        model = WorkoutSession
        fields = (
            'id',
            'date',
            'workout_type',
            'notes',
            'exercises',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_workout_type(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Workout type cannot be blank.')
        return cleaned

    def validate_exercises(self, value):
        if not value:
            raise serializers.ValidationError(
                'At least one exercise is required.'
            )
        return value

    def _create_exercises(self, session: WorkoutSession, exercises_data) -> None:
        objs = [
            WorkoutExercise(
                session=session,
                name=item['name'],
                sets=item['sets'],
                reps=item['reps'],
                weight_kg=item.get('weight_kg'),
                order=item.get('order', index),
            )
            for index, item in enumerate(exercises_data)
        ]
        WorkoutExercise.objects.bulk_create(objs)

    @transaction.atomic
    def create(self, validated_data):
        exercises_data = validated_data.pop('exercises')
        session = WorkoutSession.objects.create(**validated_data)
        self._create_exercises(session, exercises_data)
        return session

    @transaction.atomic
    def update(self, instance, validated_data):
        exercises_data = validated_data.pop('exercises', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if exercises_data is not None:
            instance.exercises.all().delete()
            self._create_exercises(instance, exercises_data)

        return instance


class FootballSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = FootballSession
        fields = (
            'id',
            'date',
            'duration_minutes',
            'session_type',
            'notes',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_session_type(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Session type cannot be blank.')
        return cleaned
