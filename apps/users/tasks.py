from celery import shared_task
from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

from apps.users.models import User


@shared_task(track_started=True)
def send_confirmation_email(user_id: int):
    user = User.objects.get(pk=user_id)
    token = default_token_generator.make_token(user)
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    verification_url = f"http://localhost:3000/email-verify/{uid}/{token}/"  # Assuming frontend is on port 3000

    message = render_to_string(
        "email_verification_email.html",
        {
            "user": user,
            "verification_url": verification_url,
        },
    )
    send_mail(
        "Verify Your Email Address",
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False,
    )


@shared_task(track_started=True)
def send_reset_password_email(user_id: int):
    user = User.objects.get(pk=user_id)
    token = default_token_generator.make_token(user)
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    reset_url = f"{settings.FRONTEND_URL.rstrip('/')}/password-reset-confirm/{uid}/{token}/"  # Assuming frontend is on port 3000

    message = render_to_string(
        "password_reset_email.html",
        {
            "reset_url": reset_url,
        },
    )
    send_mail(
        "Password Reset Request",
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False,
    )


@shared_task(track_started=True)
def resend_email_confirmation(user_id: int):
    user = User.objects.get(pk=user_id)
    token = default_token_generator.make_token(user)
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    verification_url = f"http://localhost:3000/email-verify/{uid}/{token}/"  # Assuming frontend is on port 3000

    message = render_to_string(
        "email_verification_email.html",
        {
            "user": user,
            "verification_url": verification_url,
        },
    )
    send_mail(
        "Verify Your Email Address",
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False,
    )
