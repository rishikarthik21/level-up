from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from config.filters import filter_by_date_range

from .models import FootballSession, TargetWeight, WeightEntry, WorkoutSession
from .serializers import (
    FootballSessionSerializer,
    TargetWeightSerializer,
    WeightEntrySerializer,
    WorkoutSessionSerializer,
)


class WeightEntryListCreateView(generics.ListCreateAPIView):
    serializer_class = WeightEntrySerializer

    def get_queryset(self):
        queryset = WeightEntry.objects.filter(user=self.request.user)
        return filter_by_date_range(queryset, self.request.query_params)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class WeightEntryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = WeightEntrySerializer

    def get_queryset(self):
        return WeightEntry.objects.filter(user=self.request.user)


class TargetWeightView(APIView):
    def get(self, request):
        target, _ = TargetWeight.objects.get_or_create(user=request.user)
        return Response(
            TargetWeightSerializer(target).data,
            status=status.HTTP_200_OK,
        )

    def put(self, request):
        return self._update(request, partial=False)

    def patch(self, request):
        return self._update(request, partial=True)

    def _update(self, request, partial: bool):
        target, _ = TargetWeight.objects.get_or_create(user=request.user)
        serializer = TargetWeightSerializer(
            target,
            data=request.data,
            partial=partial,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class WorkoutSessionListCreateView(generics.ListCreateAPIView):
    serializer_class = WorkoutSessionSerializer

    def get_queryset(self):
        queryset = WorkoutSession.objects.filter(
            user=self.request.user
        ).prefetch_related('exercises')
        queryset = filter_by_date_range(queryset, self.request.query_params)

        workout_type = self.request.query_params.get('workout_type')
        if workout_type:
            queryset = queryset.filter(workout_type__icontains=workout_type.strip())

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class WorkoutSessionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = WorkoutSessionSerializer

    def get_queryset(self):
        return WorkoutSession.objects.filter(
            user=self.request.user
        ).prefetch_related('exercises')


class FootballSessionListCreateView(generics.ListCreateAPIView):
    serializer_class = FootballSessionSerializer

    def get_queryset(self):
        queryset = FootballSession.objects.filter(user=self.request.user)
        queryset = filter_by_date_range(queryset, self.request.query_params)

        session_type = self.request.query_params.get('session_type')
        if session_type:
            queryset = queryset.filter(session_type__icontains=session_type.strip())

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class FootballSessionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = FootballSessionSerializer

    def get_queryset(self):
        return FootballSession.objects.filter(user=self.request.user)
