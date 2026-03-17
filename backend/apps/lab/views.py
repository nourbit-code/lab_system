from rest_framework import viewsets

from common.mixins import AuditLogMixin, FilteredQuerysetMixin
from common.permissions import RoleBasedPermission

from .models import LabResult, LabTestOrder, LabTestType
from .serializers import LabResultSerializer, LabTestOrderSerializer, LabTestTypeSerializer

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


class LabTestTypeViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = LabTestType.objects.all().order_by('id')
    serializer_class = LabTestTypeSerializer
    exact_filters = {
        "code": "code",
        "is_active": "is_active",
        "category": "category",
    }


class LabTestOrderViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = LabTestOrder.objects.all().order_by('id')
    serializer_class = LabTestOrderSerializer
    exact_filters = {
        "appointment": "appointment_id",
        "test_type": "test_type_id",
        "status": "status",
    }
    date_fields = ["sample_collected_at", "created_at"]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == "DOCTOR":
            return qs.filter(appointment__patient__primary_doctor=user)
        return qs


class LabResultViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = LabResult.objects.all().order_by('id')
    serializer_class = LabResultSerializer
    exact_filters = {
        "lab_test_order": "lab_test_order_id",
        "source_system": "source_system",
        "external_ref": "external_ref",
    }
    date_fields = ["reported_at"]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == "DOCTOR":
            return qs.filter(lab_test_order__appointment__patient__primary_doctor=user)
        return qs
