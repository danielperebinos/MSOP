from django.contrib.auth import get_user_model
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.viewsets import GenericViewSet
from rest_framework.mixins import CreateModelMixin
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.serializers import (
    UserSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
    ResendEmailVerificationSerializer,
    DetailSerializer,
)
from apps.users.tasks import send_reset_password_email, resend_email_confirmation
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class UserViewSet(CreateModelMixin, GenericViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = (AllowAny,)

    @extend_schema(responses=TokenObtainPairSerializer)
    @action(
        detail=False,
        serializer_class=UserSerializer,
        methods=["POST"],
        permission_classes=(AllowAny,),
        name="register",
        url_path="register",
    )
    def register(self, request, *args, **kwargs):
        serializer = UserSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token = RefreshToken.for_user(user)
        return Response(
            {"refresh": str(token), "access": str(token.access_token)},
            status=status.HTTP_200_OK,
        )

    @extend_schema(responses=DetailSerializer)
    @action(
        detail=False,
        serializer_class=PasswordResetRequestSerializer,
        methods=["POST"],
        permission_classes=(AllowAny,),
        name="password-reset-request",
        url_path="password-reset",
    )
    def reset_password_request(self, request, *args, **kwargs):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Do not reveal that the user does not exist
            return Response(
                {"detail": "Password reset email has been sent."},
                status=status.HTTP_200_OK,
            )

        send_reset_password_email.delay(user.id)

        return Response(
            {"detail": "Password reset email has been sent."},
            status=status.HTTP_200_OK,
        )

    @extend_schema(responses=DetailSerializer)
    @action(
        detail=False,
        serializer_class=PasswordResetConfirmSerializer,
        methods=["POST"],
        permission_classes=(AllowAny,),
        name="password-reset-confirm",
        url_path="password-reset-confirm",
    )
    def password_reset_confirm(self, request, *args, **kwargs):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"detail": "Password has been reset successfully."},
            status=status.HTTP_200_OK,
        )

    @extend_schema(responses=DetailSerializer)
    @action(
        detail=False,
        serializer_class=None,
        methods=["GET"],
        permission_classes=(AllowAny,),
        name="email-verify-confirm",
        url_path="email-verify/<str:uidb64>/<str:token>/",
    )
    def email_verification_confirm(self, request, uidb64, token, *args, **kwargs):
        try:
            uid = urlsafe_base64_decode(uidb64).decode()
            user = User._default_manager.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            user = None

        if user is not None and default_token_generator.check_token(user, token):
            user.email_verified = True
            user.save()
            return Response(
                {"detail": "Email successfully verified."}, status=status.HTTP_200_OK
            )
        else:
            return Response(
                {"detail": "Invalid verification link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

    @extend_schema(responses=DetailSerializer)
    @action(
        detail=False,
        serializer_class=ResendEmailVerificationSerializer,
        methods=["POST"],
        permission_classes=(AllowAny,),
        name="email-verify-resend",
        url_path="email-verify/resend/",
    )
    def resend_email_verification(self, request, *args, **kwargs):
        serializer = ResendEmailVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Do not reveal that the user does not exist
            return Response(
                {"detail": "Email verification link has been resent."},
                status=status.HTTP_200_OK,
            )

        if user.email_verified:
            return Response(
                {"detail": "Email is already verified."}, status=status.HTTP_200_OK
            )

        resend_email_confirmation.delay(user.id)

        return Response(
            {"detail": "Email verification link has been resent."},
            status=status.HTTP_200_OK,
        )
