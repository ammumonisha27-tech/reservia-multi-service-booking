from datetime import datetime, timedelta, timezone
import jwt
from django.conf import settings
from django.contrib.auth.models import User
from rest_framework import authentication, exceptions


def issue_jwt_token(user: User, role: str) -> str:
    payload = {
        "sub": str(user.id),
        "email": user.email,
        "name": user.get_full_name() or user.username,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm="HS256")


class JWTBearerAuthentication(authentication.BaseAuthentication):
    keyword = "Bearer"

    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header.startswith(f"{self.keyword} "):
            return None
        token = header[len(self.keyword) + 1 :].strip()
        if not token:
            return None
        try:
            payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=["HS256"])
        except jwt.PyJWTError as exc:
            raise exceptions.AuthenticationFailed("Invalid or expired session token.") from exc

        user_id = payload.get("sub")
        if not user_id:
            raise exceptions.AuthenticationFailed("Malformed session token.")
        try:
            user = User.objects.select_related("profile").get(id=int(user_id))
        except (User.DoesNotExist, ValueError) as exc:
            raise exceptions.AuthenticationFailed("Account not found.") from exc

        return (user, payload)
