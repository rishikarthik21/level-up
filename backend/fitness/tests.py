import datetime
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import (
    FootballSession,
    TargetWeight,
    WeightEntry,
    WorkoutExercise,
    WorkoutSession,
)

User = get_user_model()


class FitnessModelTests(TestCase):
    def setUp(self) -> None:
        self.user = User.objects.create_user(username='athlete', password='secret')

    def test_weight_and_target_models(self) -> None:
        entry = WeightEntry.objects.create(
            user=self.user,
            date=datetime.date(2026, 12, 4),
            weight_kg=Decimal('58.5'),
        )
        target = TargetWeight.objects.create(
            user=self.user,
            target_weight_kg=Decimal('62.0'),
        )
        self.assertEqual(entry.weight_kg, Decimal('58.5'))
        self.assertEqual(target.target_weight_kg, Decimal('62.0'))

    def test_workout_and_football_sessions(self) -> None:
        workout = WorkoutSession.objects.create(
            user=self.user,
            date=datetime.date(2026, 12, 16),
            workout_type='Upper Body',
        )
        exercise = WorkoutExercise.objects.create(
            session=workout,
            name='Pull-ups',
            sets=3,
            reps=10,
            weight_kg=None,
            order=0,
        )
        football = FootballSession.objects.create(
            user=self.user,
            date=datetime.date(2026, 12, 16),
            duration_minutes=75,
            session_type='7v7',
        )
        self.assertEqual(workout.exercises.count(), 1)
        self.assertIsNone(exercise.weight_kg)
        self.assertEqual(football.duration_minutes, 75)


class FitnessAPITests(APITestCase):
    def setUp(self) -> None:
        self.user_a = User.objects.create_user(
            username='fit_a',
            email='fita@example.com',
            password='StrongPassword123!',
        )
        self.user_b = User.objects.create_user(
            username='fit_b',
            email='fitb@example.com',
            password='StrongPassword123!',
        )
        self.token_a = Token.objects.create(user=self.user_a)
        self.token_b = Token.objects.create(user=self.user_b)

    def test_weight_and_target_crud_with_isolation(self) -> None:
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_a.key}')

        w_resp = self.client.post(
            reverse('fitness:weight-list-create'),
            {'date': '2026-12-04', 'weight_kg': '58.5'},
            format='json',
        )
        self.assertEqual(w_resp.status_code, status.HTTP_201_CREATED)
        weight_id = w_resp.data['id']

        bad_weight = self.client.post(
            reverse('fitness:weight-list-create'),
            {'date': '2026-12-05', 'weight_kg': '5.0'},
            format='json',
        )
        self.assertEqual(bad_weight.status_code, status.HTTP_400_BAD_REQUEST)

        target_url = reverse('fitness:target-weight')
        get_target = self.client.get(target_url)
        self.assertEqual(get_target.status_code, status.HTTP_200_OK)
        self.assertIsNone(get_target.data['target_weight_kg'])

        patch_target = self.client.patch(
            target_url,
            {'target_weight_kg': '62.0'},
            format='json',
        )
        self.assertEqual(patch_target.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_target.data['target_weight_kg'], '62.0')

        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_b.key}')
        other_weight = self.client.get(
            reverse('fitness:weight-detail', kwargs={'pk': weight_id})
        )
        self.assertEqual(other_weight.status_code, status.HTTP_404_NOT_FOUND)

    def test_nested_workout_exercises_and_football_crud(self) -> None:
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_a.key}')

        workout_resp = self.client.post(
            reverse('fitness:workout-list-create'),
            {
                'date': '2026-12-16',
                'workout_type': 'Upper Body',
                'notes': 'Felt strong',
                'exercises': [
                    {'name': 'Bench Press', 'sets': 4, 'reps': 8, 'weight_kg': '60.0'},
                    {'name': 'Pull-ups', 'sets': 3, 'reps': 10, 'weight_kg': None},
                ],
            },
            format='json',
        )
        self.assertEqual(workout_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(len(workout_resp.data['exercises']), 2)
        workout_id = workout_resp.data['id']

        # Empty exercises list rejected
        invalid_workout = self.client.post(
            reverse('fitness:workout-list-create'),
            {'date': '2026-12-16', 'workout_type': 'Push', 'exercises': []},
            format='json',
        )
        self.assertEqual(invalid_workout.status_code, status.HTTP_400_BAD_REQUEST)

        # Update nested exercises
        update_resp = self.client.patch(
            reverse('fitness:workout-detail', kwargs={'pk': workout_id}),
            {
                'exercises': [
                    {'name': 'Incline Press', 'sets': 3, 'reps': 10, 'weight_kg': '50.0'},
                ],
            },
            format='json',
        )
        self.assertEqual(update_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(update_resp.data['exercises']), 1)
        self.assertEqual(update_resp.data['exercises'][0]['name'], 'Incline Press')

        # Football CRUD
        fb_resp = self.client.post(
            reverse('fitness:football-list-create'),
            {
                'date': '2026-12-16',
                'duration_minutes': 75,
                'session_type': '7v7',
            },
            format='json',
        )
        self.assertEqual(fb_resp.status_code, status.HTTP_201_CREATED)

        # User B cannot delete User A's workout
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token_b.key}')
        del_resp = self.client.delete(
            reverse('fitness:workout-detail', kwargs={'pk': workout_id})
        )
        self.assertEqual(del_resp.status_code, status.HTTP_404_NOT_FOUND)
