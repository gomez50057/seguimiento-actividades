from django.contrib.auth import get_user_model
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.users.permissions import IsAdminOrReadForStaffRoles
from apps.users.serializers import EmailOrUsernameTokenObtainPairSerializer, UserSerializer


User = get_user_model()


class EmailOrUsernameTokenObtainPairView(TokenObtainPairView):
    serializer_class = EmailOrUsernameTokenObtainPairSerializer


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadForStaffRoles]
    search_fields = ["username", "email", "first_name", "last_name", "profile__area"]
    ordering_fields = ["username", "email", "date_joined"]
    ordering = ["username"]

    def get_queryset(self):
        queryset = User.objects.select_related("profile").all()
        if self.request.user.is_authenticated and self.action == "retrieve":
            return queryset
        return queryset
