from django.contrib import admin

from .models import Post, PressMention


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "is_published", "is_featured", "published_at")
    list_filter = ("is_published", "is_featured", "category")
    search_fields = ("title", "excerpt", "body")
    prepopulated_fields = {"slug": ("title",)}
    date_hierarchy = "published_at"
    actions = ["publish", "unpublish"]
    fieldsets = (
        (None, {"fields": ("title", "slug", "category", "excerpt", "body")}),
        ("Cover image", {"fields": ("cover_image", "cover_image_url")}),
        ("Author", {"fields": ("author_name", "author_role", "co_author_name", "co_author_role")}),
        ("Publishing", {"fields": ("is_published", "is_featured", "published_at")}),
    )

    @admin.action(description="Publish selected posts")
    def publish(self, request, queryset):
        queryset.update(is_published=True)

    @admin.action(description="Unpublish selected posts (back to draft)")
    def unpublish(self, request, queryset):
        queryset.update(is_published=False)


@admin.register(PressMention)
class PressMentionAdmin(admin.ModelAdmin):
    list_display = ("outlet", "title", "kind", "published_on", "is_published")
    list_filter = ("kind", "is_published")
    search_fields = ("outlet", "title", "summary")
    fields = ("outlet", "title", "url", "kind", "summary", "image", "image_url", "published_on", "is_published")
