from rest_framework import viewsets

from common.mixins import AuditLogMixin, FilteredQuerysetMixin
from common.permissions import RoleBasedPermission

from .models import InsuranceProvider, Invoice, Payment
from .serializers import InsuranceProviderSerializer, InvoiceSerializer, PaymentSerializer

ROLE_MAP = {
    'users': ['LAB_TECH', 'RECEPTIONIST'],
    'patients': ['LAB_TECH', 'RECEPTIONIST'],
    'appointments': ['LAB_TECH', 'RECEPTIONIST'],
    'lab-test-types': ['LAB_TECH'],
    'lab-test-orders': ['LAB_TECH'],
    'lab-results': ['LAB_TECH'],
    'scan-types': ['LAB_TECH'],
    'scan-orders': ['LAB_TECH'],
    'scan-results': ['LAB_TECH', 'RECEPTIONIST'],
    'inventory-items': ['RECEPTIONIST', 'LAB_TECH'],
    'inventory-transactions': ['RECEPTIONIST', 'LAB_TECH'],
    'invoices': ['RECEPTIONIST'],
    'payments': ['RECEPTIONIST'],
    'insurance-providers': ['RECEPTIONIST'],
    'activity-log': ['LAB_TECH'],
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


class InsuranceProviderViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = InsuranceProvider.objects.all().order_by('name')
    serializer_class = InsuranceProviderSerializer
    exact_filters = {
        "is_active": "is_active",
        "name": "name",
    }



