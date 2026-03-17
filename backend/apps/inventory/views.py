from rest_framework import viewsets

from common.mixins import AuditLogMixin, FilteredQuerysetMixin
from common.permissions import RoleBasedPermission

from .models import InventoryItem, InventoryTransaction
from .serializers import InventoryItemSerializer, InventoryTransactionSerializer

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


class InventoryItemViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = InventoryItem.objects.all().order_by('id')
    serializer_class = InventoryItemSerializer
    exact_filters = {
        "sku": "sku",
        "is_active": "is_active",
    }


class InventoryTransactionViewSet(AuditLogMixin, FilteredQuerysetMixin, viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    queryset = InventoryTransaction.objects.all().order_by('id')
    serializer_class = InventoryTransactionSerializer
    exact_filters = {
        "item": "item_id",
    }
    date_fields = ["created_at"]
