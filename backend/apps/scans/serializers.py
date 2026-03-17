from rest_framework import serializers

from .models import ScanOrder, ScanResult, ScanType


class ScanTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScanType
        fields = '__all__'


class ScanOrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScanOrder
        fields = '__all__'


class ScanResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScanResult
        fields = '__all__'
