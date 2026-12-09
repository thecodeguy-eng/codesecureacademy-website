from django.contrib.syndication.views import Feed
from django.urls import reverse

from .models import Post


class LatestPostsFeed(Feed):
    title = "Code Secure Academy blog"
    description = "Events, partnerships, product updates and guides from Code Secure Academy."

    def link(self):
        return reverse("blog:post_list")

    def items(self):
        return Post.objects.filter(is_published=True)[:20]

    def item_title(self, item):
        return item.title

    def item_description(self, item):
        return item.excerpt

    def item_pubdate(self, item):
        return item.published_at

    def item_author_name(self, item):
        return item.author_name
