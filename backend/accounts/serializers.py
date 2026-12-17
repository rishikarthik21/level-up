from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'date_joined')
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150, trim_whitespace=True)
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'},
    )

    def validate_username(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Username is required.')
        if User.objects.filter(username__iexact=cleaned).exists():
            raise serializers.ValidationError(
                'A user with that username already exists.'
            )
        return cleaned

    def validate_email(self, value: str) -> str:
        cleaned = value.strip().lower()
        if User.objects.filter(email__iexact=cleaned).exists():
            raise serializers.ValidationError(
                'A user with that email already exists.'
            )
        return cleaned

    def validate(self, attrs):
        candidate = User(
            username=attrs['username'],
            email=attrs['email'],
        )
        validate_password(attrs['password'], user=candidate)
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
        )


class AdminBootstrapSerializer(RegisterSerializer):
    """Validates and creates the initial Django superuser account."""

    def create(self, validated_data):
        return User.objects.create_superuser(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
        )


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(trim_whitespace=True)
    password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'},
    )
