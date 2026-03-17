from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from common.mixins import AuditLogMixin, FilteredQuerysetMixin
from common.permissions import RoleBasedPermission

from .models import User
from .serializers import UserSerializer

ROLE_MAP = {
    'users': ['DOCTOR'],
    'patients': ['DOCTOR', 'RECEPTIONIST'],
    'appointments': ['DOCTOR', 'RECEPTIONIST'],
    'lab-test-types': ['LAB_TECH', 'DOCTOR'],
    'lab-test-orders': ['LAB_TECH', 'DOCTOR'],
    'lab-results': ['LAB_TECH', 'DOCTOR'],
    'scan-types': ['LAB_TECH', 'DOCTOR'],
    'scan-orders': ['LAB_TECH', 'DOCTOR'],
    'scan-results': ['LAB_TECH', 'DOCTOR'],
    'inventory-items': ['RECEPTIONIST', 'LAB_TECH'],
    'inventory-transactions': ['RECEPTIONIST', 'LAB_TECH'],
    'invoices': ['RECEPTIONIST'],
    'payments': ['RECEPTIONIST'],
    'activity-log': ['DOCTOR'],
}

RoleBasedPermission.role_map = ROLE_MAP


class UserViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = User.objects.all().order_by('id')
    serializer_class = UserSerializer
    exact_filters = {
        "role": "role",
        "is_active": "is_active",
    }

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not (user.is_staff or user.is_superuser):
            return qs.filter(id=user.id)
        return qs


class CsrfView(APIView):
    permission_classes = [AllowAny]

    @ensure_csrf_cookie
    def get(self, request):
        return Response({"detail": "CSRF cookie set"})


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        user = authenticate(request, username=username, password=password)
        if not user:
            return Response({"detail": "Invalid credentials"}, status=400)
        login(request, user)
        return Response(UserSerializer(user).data)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        logout(request)
        return Response({"detail": "Logged out"})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)
