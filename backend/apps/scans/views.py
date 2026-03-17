from rest_framework import viewsets

from common.mixins import AuditLogMixin, FilteredQuerysetMixin
from common.permissions import RoleBasedPermission

from .models import ScanOrder, ScanResult, ScanType
from .serializers import ScanOrderSerializer, ScanResultSerializer, ScanTypeSerializer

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


class ScanTypeViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = ScanType.objects.all().order_by('id')
    serializer_class = ScanTypeSerializer
    exact_filters = {
        "code": "code",
        "is_active": "is_active",
        "modality": "modality",
    }


class ScanOrderViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = ScanOrder.objects.all().order_by('id')
    serializer_class = ScanOrderSerializer
    exact_filters = {
        "appointment": "appointment_id",
        "scan_type": "scan_type_id",
        "status": "status",
    }
    date_fields = ["performed_at", "created_at"]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == "DOCTOR":
            return qs.filter(appointment__patient__primary_doctor=user)
        return qs


class ScanResultViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = ScanResult.objects.all().order_by('id')
    serializer_class = ScanResultSerializer
    exact_filters = {
        "scan_order": "scan_order_id",
        "source_system": "source_system",
        "external_ref": "external_ref",
    }
    date_fields = ["reported_at"]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == "DOCTOR":
            return qs.filter(scan_order__appointment__patient__primary_doctor=user)
        return qs
