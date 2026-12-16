from rest_framework import generics
from rest_framework.exceptions import ValidationError

from config.filters import filter_by_date_range, parse_bool_param

from .models import StudySession, Subject
from .serializers import StudySessionSerializer, SubjectSerializer


class SubjectListCreateView(generics.ListCreateAPIView):
    serializer_class = SubjectSerializer

    def get_queryset(self):
        queryset = Subject.objects.filter(user=self.request.user)
        is_active = parse_bool_param(
            self.request.query_params.get('is_active'),
            'is_active',
        )
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SubjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = SubjectSerializer

    def get_queryset(self):
        return Subject.objects.filter(user=self.request.user)


class StudySessionListCreateView(generics.ListCreateAPIView):
    serializer_class = StudySessionSerializer

    def get_queryset(self):
        queryset = StudySession.objects.filter(
            user=self.request.user
        ).select_related('subject')
        queryset = filter_by_date_range(queryset, self.request.query_params)

        subject_id = self.request.query_params.get('subject')
        if subject_id:
            if not subject_id.isdigit():
                raise ValidationError(
                    {'subject': 'Subject ID must be an integer.'}
                )
            queryset = queryset.filter(subject_id=int(subject_id))

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class StudySessionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = StudySessionSerializer

    def get_queryset(self):
        return StudySession.objects.filter(
            user=self.request.user
        ).select_related('subject')
