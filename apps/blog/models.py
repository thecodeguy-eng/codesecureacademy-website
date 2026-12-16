import math

from django.db import models
from django.urls import reverse
from django.utils import timezone

from .rendering import render_body


class Post(models.Model):
    class Category(models.TextChoices):
        EVENTS = "events", "Events"
        PARTNERSHIPS = "partnerships", "Partnerships"
        PRODUCT = "product", "Product updates"
        COMMUNITY = "community", "Community"
        GUIDES = "guides", "Guides"

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True)
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.EVENTS)
    excerpt = models.CharField(max_length=300, help_text="One or two sentences shown on cards and in search results.")
    cover_image = models.ImageField(upload_to="blog/", blank=True, null=True, help_text="Uploaded via Cloudinary.")
    cover_image_url = models.URLField(blank=True, help_text="Optional hotlinked image, used if no upload is set.")
    body = models.TextField(
        help_text="Plain text. Use '## Heading', '- bullet', '1. step', '> quote', **bold**, [text](https://link). "
        "Blank line = new paragraph."
    )
    author_name = models.CharField(max_length=100, default="Code Secure Academy Team")
    author_role = models.CharField(max_length=100, blank=True)
    co_author_name = models.CharField(max_length=100, blank=True, help_text="Optional second name shown in the byline.")
    co_author_role = models.CharField(max_length=100, blank=True)
    is_featured = models.BooleanField(default=False, help_text="Shown large at the top of the blog. Only the newest featured post is used.")
    is_published = models.BooleanField(default=False, help_text="Untick to keep a draft. Drafts are only visible to staff.")
    published_at = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-published_at"]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("blog:post_detail", args=[self.slug])

    @property
    def display_cover_image(self):
        if self.cover_image:
            return self.cover_image.url
        if self.cover_image_url:
            return self.cover_image_url
        from django.templatetags.static import static

        return static(f"img/blog/cover-{self.category}.png")

    @property
    def rendered(self):
        if not hasattr(self, "_rendered"):
            self._rendered = render_body(self.body)
        return self._rendered

    @property
    def body_html(self):
        return self.rendered[0]

    @property
    def toc(self):
        return self.rendered[1]

    @property
    def read_minutes(self):
        return max(1, math.ceil(len(self.body.split()) / 200))


class PressMention(models.Model):
    """A place where Code Secure Academy has been featured or announced."""

    class Kind(models.TextChoices):
        PRESS_RELEASE = "press_release", "Press release"
        LISTING = "listing", "Directory listing"
        ARTICLE = "article", "Article"
        FEATURE = "feature", "Feature"
        INTERVIEW = "interview", "Interview"
        PODCAST = "podcast", "Podcast"

    outlet = models.CharField(max_length=100, help_text="Where it appeared, e.g. IssueWire.")
    title = models.CharField(max_length=250)
    url = models.URLField()
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.ARTICLE)
    summary = models.CharField(max_length=300, blank=True, help_text="One or two positive, accurate sentences.")
    image = models.ImageField(upload_to="press/", blank=True, null=True, help_text="Optional thumbnail, uploaded via Cloudinary.")
    image_url = models.URLField(blank=True, help_text="Optional hotlinked thumbnail, used if no upload is set.")
    published_on = models.DateField()
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["-published_on"]
        verbose_name = "press mention"

    def __str__(self):
        return f"{self.outlet}: {self.title}"

    @property
    def display_image(self):
        if self.image:
            return self.image.url
        if self.image_url:
            return self.image_url
        from django.templatetags.static import static

        return static(f"img/blog/press-kind-{self.kind}.png")
