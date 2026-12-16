from django.urls import path

from .views import JournalEntryDetailView, JournalEntryListCreateView

app_name = 'journal'

urlpatterns = [
    path(
        'entries/',
        JournalEntryListCreateView.as_view(),
        name='entry-list-create',
    ),
    path(
        'entries/<int:pk>/',
        JournalEntryDetailView.as_view(),
        name='entry-detail',
    ),
]
