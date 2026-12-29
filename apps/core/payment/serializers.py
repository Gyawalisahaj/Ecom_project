from rest_framework import serializers
from .models import PaymentTransaction

class KhaltiInitiateSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()

class KhaltiVerifySerializer(serializers.Serializer):
    pidx = serializers.CharField(max_length=120)

class PaymentTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentTransaction
        fields = ['id', 'order', 'provider', 'pidx', 'transaction_id', 'amount_paisa', 'status', 'created_at']