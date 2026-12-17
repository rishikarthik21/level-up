from django.contrib.auth import get_user_model
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()
_TEST_BOOTSTRAP_SECRET = 'bootstrap-test-secret-with-at-least-32-chars'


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


class AdminBootstrapAPITests(APITestCase):
    def setUp(self) -> None:
        self.url = reverse('accounts:bootstrap-admin')
        self.payload = {
            'username': 'admin_root',
            'email': 'Admin@Example.com',
            'password': 'VeryStrongAdminPassword!987',
        }

    @override_settings(ADMIN_BOOTSTRAP_SECRET='')
    def test_bootstrap_disabled_when_secret_unset(self) -> None:
        resp = self.client.post(
            self.url,
            self.payload,
            HTTP_X_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET,
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(User.objects.filter(is_superuser=True).exists())

    @override_settings(ADMIN_BOOTSTRAP_SECRET='too-short-secret')
    def test_bootstrap_disabled_when_secret_too_short(self) -> None:
        resp = self.client.post(
            self.url,
            self.payload,
            HTTP_X_BOOTSTRAP_SECRET='too-short-secret',
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(User.objects.filter(is_superuser=True).exists())

    @override_settings(ADMIN_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET)
    def test_bootstrap_rejects_non_post_and_unauthorized_requests(self) -> None:
        get_resp = self.client.get(
            self.url,
            HTTP_X_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET,
        )
        self.assertEqual(get_resp.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

        missing_secret_resp = self.client.post(
            self.url,
            self.payload,
            format='json',
        )
        self.assertEqual(
            missing_secret_resp.status_code,
            status.HTTP_403_FORBIDDEN,
        )

        wrong_secret_resp = self.client.post(
            self.url,
            self.payload,
            HTTP_X_BOOTSTRAP_SECRET='wrong-secret-value-that-does-not-match-env',
            format='json',
        )
        self.assertEqual(wrong_secret_resp.status_code, status.HTTP_403_FORBIDDEN)
        self.assertNotIn(_TEST_BOOTSTRAP_SECRET, str(wrong_secret_resp.data))
        self.assertFalse(User.objects.filter(is_superuser=True).exists())

    @override_settings(ADMIN_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET)
    def test_bootstrap_validates_credentials_without_exposing_password(
        self,
    ) -> None:
        weak_resp = self.client.post(
            self.url,
            {
                'username': 'admin_root',
                'email': 'admin@example.com',
                'password': '123',
            },
            HTTP_X_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET,
            format='json',
        )
        self.assertEqual(weak_resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertNotIn('123', str(weak_resp.data))
        self.assertFalse(User.objects.filter(is_superuser=True).exists())

    @override_settings(ADMIN_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET)
    def test_bootstrap_creates_superuser_once_and_blocks_reuse(self) -> None:
        create_resp = self.client.post(
            self.url,
            self.payload,
            HTTP_X_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET,
            format='json',
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_resp.data['user']['username'], 'admin_root')
        self.assertEqual(create_resp.data['user']['email'], 'admin@example.com')
        self.assertNotIn('password', str(create_resp.data))
        self.assertNotIn('token', create_resp.data)

        admin_user = User.objects.get(username='admin_root')
        self.assertTrue(admin_user.is_superuser)
        self.assertTrue(admin_user.is_staff)
        self.assertTrue(
            admin_user.check_password('VeryStrongAdminPassword!987'),
        )

        # Reuse attempt with valid secret must be blocked
        reuse_resp = self.client.post(
            self.url,
            {
                'username': 'second_admin',
                'email': 'second@example.com',
                'password': 'AnotherStrongPassword!987',
            },
            HTTP_X_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET,
            format='json',
        )
        self.assertEqual(reuse_resp.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(User.objects.filter(is_superuser=True).count(), 1)
        self.assertFalse(User.objects.filter(username='second_admin').exists())

    @override_settings(ADMIN_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET)
    def test_bootstrap_blocked_when_superuser_already_exists(self) -> None:
        User.objects.create_superuser(
            username='existing_admin',
            email='existing_admin@example.com',
            password='ExistingStrongPassword!123',
        )
        resp = self.client.post(
            self.url,
            self.payload,
            HTTP_X_BOOTSTRAP_SECRET=_TEST_BOOTSTRAP_SECRET,
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(User.objects.filter(is_superuser=True).count(), 1)
