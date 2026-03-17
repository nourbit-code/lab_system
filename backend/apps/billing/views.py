from rest_framework import viewsets

from common.mixins import AuditLogMixin, FilteredQuerysetMixin
from common.permissions import RoleBasedPermission

from .models import Invoice, Payment
from .serializers import InvoiceSerializer, PaymentSerializer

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


class InvoiceViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = Invoice.objects.all().order_by('id')
    serializer_class = InvoiceSerializer
    exact_filters = {
        "patient": "patient_id",
        "status": "status",
        "appointment": "appointment_id",
    }
    date_fields = ["created_at"]


class PaymentViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = Payment.objects.all().order_by('id')
    serializer_class = PaymentSerializer
    exact_filters = {
        "invoice": "invoice_id",
        "method": "method",
    }
    date_fields = ["paid_at"]
