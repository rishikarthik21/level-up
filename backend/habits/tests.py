import datetime

from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Habit, HabitCategory, HabitCompletion

User = get_user_model()


class HabitModelTests(TestCase):
    def setUp(self) -> None:
        self.user = User.objects.create_user(username='tester', password='secret')

    def test_unique_completion_per_habit_and_date(self) -> None:
        habit = Habit.objects.create(
            user=self.user,
            name='Python algorithms',
            category=HabitCategory.LEARNING,
            tag='Python',
            duration_label='45 min',
        )
        today = datetime.date(2026, 12, 16)
        HabitCompletion.objects.create(habit=habit, date=today, completed=True)

        with self.assertRaises(IntegrityError):
            HabitCompletion.objects.create(
                habit=habit, date=today, completed=False
            )


class HabitsAPITests(APITestCase):
    def setUp(self) -> None:
        self.user_a = User.objects.create_user(
            username='user_a',
            email='a@example.com',
            password='StrongPassword123!',
        )
        self.user_b = User.objects.create_user(
            username='user_b',
            email='b@example.com',
            password='StrongPassword123!',
        )
        self.token_a = Token.objects.create(user=self.user_a)
        self.token_b = Token.objects.create(user=self.user_b)

    def test_requires_authentication(self) -> None:
        resp = self.client.get(reverse('habits:habit-list-create'))
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_habit_crud_completion_history_and_isolation(self) -> None:
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_a.key}')

        create_resp = self.client.post(
            reverse('habits:habit-list-create'),
            {
                'name': 'Morning workout',
                'category': 'Fitness',
                'tag': 'Workout',
                'duration_label': '45 min',
                'user': self.user_b.id,  # Should be ignored
            },
            format='json',
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        habit_id = create_resp.data['id']
        self.assertEqual(
            Habit.objects.get(pk=habit_id).user_id,
            self.user_a.id,
        )

        # Mark complete then incomplete on same date
        comp_url = reverse('habits:habit-completions', kwargs={'pk': habit_id})
        mark_done = self.client.post(
            comp_url,
            {'date': '2026-12-16', 'completed': True},
            format='json',
        )
        self.assertEqual(mark_done.status_code, status.HTTP_201_CREATED)
        self.assertTrue(mark_done.data['completed'])

        mark_undone = self.client.post(
            comp_url,
            {'date': '2026-12-16', 'completed': False},
            format='json',
        )
        self.assertEqual(mark_undone.status_code, status.HTTP_200_OK)
        self.assertFalse(mark_undone.data['completed'])
        self.assertEqual(HabitCompletion.objects.filter(habit_id=habit_id).count(), 1)

        # Retrieve completion history
        history_resp = self.client.get(
            reverse('habits:completion-history'),
            {'date': '2026-12-16', 'completed': 'false'},
        )
        self.assertEqual(history_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(history_resp.data['count'], 1)

        # User B isolation
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_b.key}')
        list_b = self.client.get(reverse('habits:habit-list-create'))
        self.assertEqual(list_b.data['count'], 0)
        detail_b = self.client.get(
            reverse('habits:habit-detail', kwargs={'pk': habit_id})
        )
        self.assertEqual(detail_b.status_code, status.HTTP_404_NOT_FOUND)
        comp_b = self.client.post(
            comp_url,
            {'date': '2026-12-16', 'completed': True},
            format='json',
        )
        self.assertEqual(comp_b.status_code, status.HTTP_404_NOT_FOUND)

    def test_invalid_habit_inputs(self) -> None:
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_a.key}')
        blank_resp = self.client.post(
            reverse('habits:habit-list-create'),
            {'name': '   ', 'category': 'Fitness'},
            format='json',
        )
        self.assertEqual(blank_resp.status_code, status.HTTP_400_BAD_REQUEST)

        bad_date_resp = self.client.get(
            reverse('habits:completion-history'),
            {'date': 'invalid-date'},
        )
        self.assertEqual(bad_date_resp.status_code, status.HTTP_400_BAD_REQUEST)
