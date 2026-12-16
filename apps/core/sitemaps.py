from django.contrib.sitemaps import Sitemap
from django.urls import reverse

from apps.blog.models import Post
from apps.cohorts.models import Track
from apps.marketplace.models import Listing


class StaticViewSitemap(Sitemap):
    priority = 0.6
    changefreq = "weekly"

    def items(self):
        return ["home", "about", "faq", "blog:post_list", "press"]

    def location(self, item):
        return reverse(item)


class TrackSitemap(Sitemap):
    priority = 0.9
    changefreq = "weekly"

    def items(self):
        return Track.objects.filter(is_active=True)

    def location(self, obj):
        return obj.get_absolute_url()


class ListingSitemap(Sitemap):
    priority = 0.5
    changefreq = "weekly"

    def items(self):
        return Listing.objects.filter(status=Listing.Status.ACTIVE)

    def location(self, obj):
        return obj.get_absolute_url()


class BlogSitemap(Sitemap):
    priority = 0.7
    changefreq = "monthly"

    def items(self):
        return Post.objects.filter(is_published=True)

    def lastmod(self, obj):
        return obj.updated_at


class TeamSitemap(Sitemap):
    priority = 0.5
    changefreq = "monthly"

    def items(self):
        from apps.core.models import TeamMember

        return TeamMember.objects.filter(is_active=True)


sitemaps = {
    "team": TeamSitemap,
    "blog": BlogSitemap,
    "static": StaticViewSitemap,
    "tracks": TrackSitemap,
    "marketplace": ListingSitemap,
}
