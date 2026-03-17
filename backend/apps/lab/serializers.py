from rest_framework import serializers

from .models import LabResult, LabTestOrder, LabTestType


class LabTestTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabTestType
        fields = '__all__'


class LabTestOrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabTestOrder
        fields = '__all__'


class LabResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabResult
        fields = '__all__'
