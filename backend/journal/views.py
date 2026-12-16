from django.db.models import Q
from django.db.models.expressions import RawSQL
from rest_framework import generics
from rest_framework.exceptions import ValidationError

from config.filters import filter_by_date_range

from .models import JournalEntry, JournalMood
from .serializers import JournalEntrySerializer


class JournalEntryListCreateView(generics.ListCreateAPIView):
    serializer_class = JournalEntrySerializer

    def get_queryset(self):
        queryset = JournalEntry.objects.filter(user=self.request.user)
        queryset = filter_by_date_range(queryset, self.request.query_params)

        mood = self.request.query_params.get('mood')
        if mood:
            if mood not in JournalMood.values:
                raise ValidationError({'mood': 'Invalid mood value.'})
            queryset = queryset.filter(mood=mood)

        tag = self.request.query_params.get('tag')
        if tag and tag.strip():
            queryset = queryset.filter(
                id__in=JournalEntry.objects.filter(user=self.request.user)
                .annotate(
                    _tag_match=RawSQL(
                        'EXISTS (SELECT 1 FROM unnest(tags) AS t WHERE LOWER(t) = LOWER(%s))',
                        [tag.strip()],
                    )
                )
                .filter(_tag_match=True)
                .values('id')
            )

        search = self.request.query_params.get('search')
        if search and search.strip():
            term = search.strip()
            tag_matches = (
                JournalEntry.objects.filter(user=self.request.user)
                .annotate(
                    _search_tag=RawSQL(
                        'EXISTS (SELECT 1 FROM unnest(tags) AS t WHERE t ILIKE %s)',
                        [f'%{term}%'],
                    )
                )
                .filter(_search_tag=True)
                .values('id')
            )
            queryset = queryset.filter(
                Q(title__icontains=term)
                | Q(content__icontains=term)
                | Q(went_well__icontains=term)
                | Q(could_improve__icontains=term)
                | Q(learned__icontains=term)
                | Q(grateful_for__icontains=term)
                | Q(tomorrow_priority__icontains=term)
                | Q(id__in=tag_matches)
            )

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class JournalEntryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = JournalEntrySerializer

    def get_queryset(self):
        return JournalEntry.objects.filter(user=self.request.user)
