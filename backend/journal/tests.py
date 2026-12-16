import datetime

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import JournalEntry, JournalMood

User = get_user_model()


class JournalModelTests(TestCase):
    def setUp(self) -> None:
        self.user = User.objects.create_user(username='writer', password='secret')

    def test_journal_entry_with_reflections_and_validation(self) -> None:
        entry = JournalEntry(
            user=self.user,
            date=datetime.date(2026, 12, 16),
            title='Daily check-in',
            mood=JournalMood.FOCUSED,
            tags=['python', 'focus'],
            went_well='Finished PostgreSQL models.',
        )
        entry.full_clean()
        entry.save()
        self.assertEqual(entry.tags, ['python', 'focus'])

        empty_entry = JournalEntry(
            user=self.user,
            date=datetime.date(2026, 12, 16),
            title='Empty body',
        )
        with self.assertRaises(ValidationError):
            empty_entry.full_clean()


class JournalAPITests(APITestCase):
    def setUp(self) -> None:
        self.user_a = User.objects.create_user(
            username='journal_a',
            email='ja@example.com',
            password='StrongPassword123!',
        )
        self.user_b = User.objects.create_user(
            username='journal_b',
            email='jb@example.com',
            password='StrongPassword123!',
        )
        self.token_a = Token.objects.create(user=self.user_a)
        self.token_b = Token.objects.create(user=self.user_b)

    def test_journal_crud_search_and_filters(self) -> None:
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_a.key}')

        url = reverse('journal:entry-list-create')
        e1 = self.client.post(
            url,
            {
                'date': '2026-12-15',
                'title': 'DRF Architecture',
                'content': 'Built token auth endpoints.',
                'mood': 'Focused',
                'tags': ['Python', 'python', 'Backend'],
                'went_well': 'Clean separation of serializers.',
            },
            format='json',
        )
        self.assertEqual(e1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(e1.data['tags'], ['Python', 'Backend'])

        e2 = self.client.post(
            url,
            {
                'date': '2026-12-16',
                'title': 'Evening Match',
                'content': '',
                'mood': 'Energized',
                'tags': ['Football'],
                'went_well': 'Great stamina in 7v7.',
                'tomorrow_priority': 'Write API tests.',
            },
            format='json',
        )
        self.assertEqual(e2.status_code, status.HTTP_201_CREATED)

        # Filter by mood
        mood_resp = self.client.get(url, {'mood': 'Focused'})
        self.assertEqual(mood_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(mood_resp.data['count'], 1)
        self.assertEqual(mood_resp.data['results'][0]['title'], 'DRF Architecture')

        # Filter by tag (case-insensitive)
        tag_resp = self.client.get(url, {'tag': 'python'})
        self.assertEqual(tag_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(tag_resp.data['count'], 1)

        # Search across reflection fields
        search_resp = self.client.get(url, {'search': 'stamina'})
        self.assertEqual(search_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(search_resp.data['count'], 1)
        self.assertEqual(search_resp.data['results'][0]['title'], 'Evening Match')

        # Filter by date
        date_resp = self.client.get(url, {'date': '2026-12-15'})
        self.assertEqual(date_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(date_resp.data['count'], 1)

        # Invalid input rejected
        bad_entry = self.client.post(
            url,
            {'date': '2026-12-16', 'title': 'Empty content and reflections'},
            format='json',
        )
        self.assertEqual(bad_entry.status_code, status.HTTP_400_BAD_REQUEST)

        # User B isolation
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_b.key}')
        other_detail = self.client.get(
            reverse('journal:entry-detail', kwargs={'pk': e1.data['id']})
        )
        self.assertEqual(other_detail.status_code, status.HTTP_404_NOT_FOUND)
