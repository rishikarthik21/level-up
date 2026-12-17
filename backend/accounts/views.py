import secrets

from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.db import connection, transaction
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .serializers import (
    AdminBootstrapSerializer,
    LoginSerializer,
    RegisterSerializer,
    UserSerializer,
)

User = get_user_model()
_MIN_BOOTSTRAP_SECRET_LENGTH = 32
_ADMIN_BOOTSTRAP_LOCK_ID = 84729104


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {
            'token': token.key,
            'user': UserSerializer(user).data,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    user = authenticate(
        request=request,
        username=serializer.validated_data['username'],
        password=serializer.validated_data['password'],
    )
    if user is None:
        return Response(
            {'detail': 'Invalid username or password.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {
            'token': token.key,
            'user': UserSerializer(user).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    Token.objects.filter(user=request.user).delete()
    return Response(
        {'detail': 'Successfully logged out.'},
        status=status.HTTP_200_OK,
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    return Response(
        UserSerializer(request.user).data,
        status=status.HTTP_200_OK,
    )


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def bootstrap_admin_view(request):
    """Temporary one-time endpoint to create the initial Django superuser."""
    configured_secret = getattr(settings, 'ADMIN_BOOTSTRAP_SECRET', '').strip()
    if len(configured_secret) < _MIN_BOOTSTRAP_SECRET_LENGTH:
        return Response(
            {'detail': 'Not found.'},
            status=status.HTTP_404_NOT_FOUND,
        )

    provided_secret = request.headers.get('X-Bootstrap-Secret', '')
    if not provided_secret or not secrets.compare_digest(
        provided_secret,
        configured_secret,
    ):
        return Response(
            {'detail': 'Invalid bootstrap secret.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    with transaction.atomic():
        if connection.vendor == 'postgresql':
            with connection.cursor() as cursor:
                cursor.execute(
                    'SELECT pg_advisory_xact_lock(%s);',
                    [_ADMIN_BOOTSTRAP_LOCK_ID],
                )

        if User.objects.filter(is_superuser=True).exists():
            return Response(
                {'detail': 'Admin bootstrap has already been completed.'},
                status=status.HTTP_409_CONFLICT,
            )

        serializer = AdminBootstrapSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

    return Response(
        {
            'detail': 'Superuser created successfully.',
            'user': UserSerializer(user).data,
        },
        status=status.HTTP_201_CREATED,
    )
