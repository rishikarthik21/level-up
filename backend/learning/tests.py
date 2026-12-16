import datetime
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import StudySession, Subject, SubjectAccentColor

User = get_user_model()


class LearningModelTests(TestCase):
    def setUp(self) -> None:
        self.user = User.objects.create_user(username='learner', password='secret')

    def test_case_insensitive_unique_subject_and_session(self) -> None:
        subject = Subject.objects.create(
            user=self.user,
            name='Python',
            accent_color=SubjectAccentColor.INDIGO,
            weekly_goal_hours=Decimal('5.0'),
        )
        session = StudySession.objects.create(
            user=self.user,
            subject=subject,
            topic='Decorators',
            date=datetime.date(2026, 12, 16),
            duration_minutes=90,
        )
        self.assertEqual(session.subject, subject)

        with self.assertRaises(IntegrityError):
            Subject.objects.create(
                user=self.user,
                name='python',
                weekly_goal_hours=Decimal('3.0'),
            )


class LearningAPITests(APITestCase):
    def setUp(self) -> None:
        self.user_a = User.objects.create_user(
            username='learn_a',
            email='la@example.com',
            password='StrongPassword123!',
        )
        self.user_b = User.objects.create_user(
            username='learn_b',
            email='lb@example.com',
            password='StrongPassword123!',
        )
        self.token_a = Token.objects.create(user=self.user_a)
        self.token_b = Token.objects.create(user=self.user_b)

    def test_subject_and_session_crud_with_fk_isolation(self) -> None:
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_a.key}')

        subj_resp = self.client.post(
            reverse('learning:subject-list-create'),
            {
                'name': 'Python',
                'description': 'Algorithms and clean code',
                'accent_color': 'indigo',
                'weekly_goal_hours': '5.0',
            },
            format='json',
        )
        self.assertEqual(subj_resp.status_code, status.HTTP_201_CREATED)
        subject_id = subj_resp.data['id']

        dup_subj = self.client.post(
            reverse('learning:subject-list-create'),
            {'name': 'python', 'weekly_goal_hours': '3.0'},
            format='json',
        )
        self.assertEqual(dup_subj.status_code, status.HTTP_400_BAD_REQUEST)

        session_resp = self.client.post(
            reverse('learning:session-list-create'),
            {
                'subject': subject_id,
                'topic': 'Asyncio',
                'date': '2026-12-16',
                'duration_minutes': 90,
                'notes': 'Event loop fundamentals',
            },
            format='json',
        )
        self.assertEqual(session_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(session_resp.data['subject_name'], 'Python')

        # User B cannot attach a session to User A's subject
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_b.key}')
        cross_user_session = self.client.post(
            reverse('learning:session-list-create'),
            {
                'subject': subject_id,
                'topic': 'Unauthorized',
                'date': '2026-12-16',
                'duration_minutes': 30,
            },
            format='json',
        )
        self.assertEqual(cross_user_session.status_code, status.HTTP_400_BAD_REQUEST)
