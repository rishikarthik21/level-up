from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from config.filters import filter_by_date_range, parse_bool_param

from .models import Habit, HabitCategory, HabitCompletion
from .serializers import (
    HabitCompletionSerializer,
    HabitCompletionUpsertSerializer,
    HabitSerializer,
)


class HabitListCreateView(generics.ListCreateAPIView):
    serializer_class = HabitSerializer

    def get_queryset(self):
        queryset = Habit.objects.filter(user=self.request.user)
        is_active = parse_bool_param(
            self.request.query_params.get('is_active'),
            'is_active',
        )
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active)

        category = self.request.query_params.get('category')
        if category:
            if category not in HabitCategory.values:
                raise ValidationError({'category': 'Invalid habit category.'})
            queryset = queryset.filter(category=category)

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class HabitDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = HabitSerializer

    def get_queryset(self):
        return Habit.objects.filter(user=self.request.user)


class HabitCompletionHistoryListView(generics.ListAPIView):
    serializer_class = HabitCompletionSerializer

    def get_queryset(self):
        queryset = HabitCompletion.objects.filter(
            habit__user=self.request.user
        ).select_related('habit')

        queryset = filter_by_date_range(queryset, self.request.query_params)

        habit_id = self.request.query_params.get('habit')
        if habit_id:
            if not habit_id.isdigit():
                raise ValidationError({'habit': 'Habit ID must be an integer.'})
            queryset = queryset.filter(habit_id=int(habit_id))

        completed = parse_bool_param(
            self.request.query_params.get('completed'),
            'completed',
        )
        if completed is not None:
            queryset = queryset.filter(completed=completed)

        return queryset


class HabitCompletionToggleView(APIView):
    def get(self, request, pk: int):
        habit = get_object_or_404(Habit, pk=pk, user=request.user)
        queryset = HabitCompletion.objects.filter(habit=habit).select_related(
            'habit'
        )
        queryset = filter_by_date_range(queryset, request.query_params)
        serializer = HabitCompletionSerializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, pk: int):
        habit = get_object_or_404(Habit, pk=pk, user=request.user)
        input_serializer = HabitCompletionUpsertSerializer(data=request.data)
        input_serializer.is_valid(raise_exception=True)

        completion, created = HabitCompletion.objects.update_or_create(
            habit=habit,
            date=input_serializer.validated_data['date'],
            defaults={'completed': input_serializer.validated_data['completed']},
        )
        output = HabitCompletionSerializer(completion).data
        return Response(
            output,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )
