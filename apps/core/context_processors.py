from django.conf import settings
from django.utils import timezone

from .forms import WaitlistSignupForm
from .models import SiteSettings


def site_settings(request):
    from .services import _next_enrollment_deadline

    next_enrollment_deadline = _next_enrollment_deadline()
    next_cohort_start = _next_cohort_start()
    today = timezone.localdate()
    # Festive touches (logo hat, ticker greeting) run Dec 1 - Jan 6 only.
    is_festive = (today.month == 12) or (today.month == 1 and today.day <= 6)

    return {
        "site_settings": SiteSettings.load(),
        "INSTAGRAM_URL": settings.INSTAGRAM_URL,
        "FACEBOOK_URL": settings.FACEBOOK_URL,
        "X_URL": settings.X_URL,
        "WHATSAPP_CONTACT_NUMBER": settings.WHATSAPP_CONTACT_NUMBER,
        "WHATSAPP_CHANNEL_URL": settings.WHATSAPP_CHANNEL_URL,
        "footer_waitlist_form": WaitlistSignupForm(),
        "next_enrollment_deadline": next_enrollment_deadline,
        "next_cohort_start": next_cohort_start,
        "is_festive": is_festive,
    }


def _next_cohort_start():
    """Start date of the soonest open cohort that hasn't started yet."""
    from apps.cohorts.models import Cohort

    return (
        Cohort.objects.filter(status=Cohort.Status.OPEN, start_date__gte=timezone.localdate())
        .order_by("start_date")
        .values_list("start_date", flat=True)
        .first()
    )
