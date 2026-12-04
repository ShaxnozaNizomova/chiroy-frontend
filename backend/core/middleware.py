from django.conf import settings
from django.http import HttpResponse, JsonResponse
from rest_framework.authentication import TokenAuthentication
from rest_framework.exceptions import AuthenticationFailed


class CorsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def _origin_allowed(self, origin):
        if not origin:
            return False
        if origin in getattr(settings, "CORS_ALLOWED_ORIGINS", []):
            return True
        if settings.DEBUG and (
            origin.startswith("http://localhost:") or origin.startswith("http://127.0.0.1:")
        ):
            return True
        return False

    def _set_headers(self, response, origin):
        response["Access-Control-Allow-Origin"] = origin
        response["Access-Control-Allow-Credentials"] = "true"
        response["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type, X-Requested-With, Authorization"
        response.setdefault("Vary", "Origin")
        return response

    def __call__(self, request):
        origin = request.headers.get("Origin")
        if request.method == "OPTIONS" and self._origin_allowed(origin):
            response = HttpResponse(status=204)
            return self._set_headers(response, origin)

        response = self.get_response(request)
        if self._origin_allowed(origin):
            return self._set_headers(response, origin)
        return response


class ApiTokenAuthenticationMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        self.authentication = TokenAuthentication()

    def __call__(self, request):
        if request.path.startswith("/api/") and request.headers.get("Authorization"):
            try:
                authenticated = self.authentication.authenticate(request)
            except AuthenticationFailed as error:
                response = JsonResponse({"detail": str(error)}, status=401)
                response["WWW-Authenticate"] = self.authentication.authenticate_header(request)
                return response
            if authenticated:
                request.user, request.auth = authenticated

        return self.get_response(request)