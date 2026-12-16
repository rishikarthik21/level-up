from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class AccountsAPITests(APITestCase):
    def test_register_login_me_and_logout_flow(self) -> None:
        register_url = reverse('accounts:register')
        response = self.client.post(
            register_url,
            {
                'username': 'rishi',
                'email': 'Rishi@Example.com',
                'password': 'StrongPassword123!',
            },
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('token', response.data)
        self.assertEqual(response.data['user']['email'], 'rishi@example.com')

        user = User.objects.get(username='rishi')
        self.assertTrue(user.check_password('StrongPassword123!'))

        me_url = reverse('accounts:me')
        unauth_resp = self.client.get(me_url)
        self.assertEqual(unauth_resp.status_code, status.HTTP_401_UNAUTHORIZED)

        token = response.data['token']
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        me_resp = self.client.get(me_url)
        self.assertEqual(me_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(me_resp.data['username'], 'rishi')

        logout_resp = self.client.post(reverse('accounts:logout'))
        self.assertEqual(logout_resp.status_code, status.HTTP_200_OK)

        after_logout = self.client.get(me_url)
        self.assertEqual(after_logout.status_code, status.HTTP_401_UNAUTHORIZED)

        # Login succeeds even if stale token header is cleared or still present
        login_resp = self.client.post(
            reverse('accounts:login'),
            {'username': 'rishi', 'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        self.assertIn('token', login_resp.data)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Token {login_resp.data['token']}"
        )
        me_again = self.client.get(me_url)
        self.assertEqual(me_again.status_code, status.HTTP_200_OK)

    def test_invalid_registration_and_bad_login(self) -> None:
        User.objects.create_user(
            username='existing',
            email='existing@example.com',
            password='StrongPassword123!',
        )

        dup_resp = self.client.post(
            reverse('accounts:register'),
            {
                'username': 'EXISTING',
                'email': 'new@example.com',
                'password': 'StrongPassword123!',
            },
            format='json',
        )
        self.assertEqual(dup_resp.status_code, status.HTTP_400_BAD_REQUEST)

        weak_resp = self.client.post(
            reverse('accounts:register'),
            {
                'username': 'newuser',
                'email': 'new@example.com',
                'password': '123',
            },
            format='json',
        )
        self.assertEqual(weak_resp.status_code, status.HTTP_400_BAD_REQUEST)

        bad_login = self.client.post(
            reverse('accounts:login'),
            {'username': 'existing', 'password': 'wrongpassword'},
            format='json',
        )
        self.assertEqual(bad_login.status_code, status.HTTP_401_UNAUTHORIZED)
