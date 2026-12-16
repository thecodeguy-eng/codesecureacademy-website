from django.contrib import admin

from .admin_mixins import BroadcastEmailAdminMixin
from .models import FAQ, SiteSettings, TeamMember, WaitlistSignup


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ("students_trained", "cohorts_run", "hiring_partners", "announcement_enabled")

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ("question", "order")
    list_editable = ("order",)


@admin.register(WaitlistSignup)
class WaitlistSignupAdmin(BroadcastEmailAdminMixin, admin.ModelAdmin):
    list_display = ("email", "joined_at", "notified_at")
    search_fields = ("email",)
    actions = ["broadcast_email"]

    def get_broadcast_email(self, obj):
        return obj.email


@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    list_display = ("name", "role", "order", "is_active")
    list_editable = ("order", "is_active")
    prepopulated_fields = {"slug": ("name",)}
    fieldsets = (
        (None, {"fields": ("name", "slug", "role", "short_title", "order", "is_active")}),
        ("Photo", {"fields": ("photo", "photo_static")}),
        ("Profile", {"fields": ("intro", "story", "focus", "highlights", "links", "blog_author_name")}),
        ("Social links (leave blank to hide)", {"fields": ("linkedin_url", "x_url", "github_url", "instagram_url", "facebook_url", "website_url", "email")}),
    )
