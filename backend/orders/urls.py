from django.urls import path
from .views import CreateCODOrderView, MyOrdersView, AdminAllOrdersView, AdminUpdateOrderStatusView

urlpatterns = [
    path("", MyOrdersView.as_view()),                     # user: my orders
    path("admin/all/", AdminAllOrdersView.as_view()),     # admin: all orders
    path("admin/<int:order_id>/status/",
         AdminUpdateOrderStatusView.as_view()),  # admin: status update

    path("create-cod/", CreateCODOrderView.as_view()),
]
