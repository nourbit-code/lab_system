from rest_framework import viewsets

from common.mixins import AuditLogMixin, FilteredQuerysetMixin
from common.permissions import RoleBasedPermission

from .models import Patient
from .serializers import PatientSerializer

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


class PatientViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = Patient.objects.all().order_by('id')
    serializer_class = PatientSerializer
    exact_filters = {
        "external_id": "external_id",
        "is_active": "is_active",
        "primary_doctor": "primary_doctor_id",
    }
    date_fields = ["created_at"]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == "DOCTOR":
            return qs.filter(primary_doctor=user)
        return qs
