from django.core.paginator import Paginator
from django.db.models import Q
from django.http import Http404
from django.shortcuts import get_object_or_404, render

from .models import Post, PressMention

PAGE_SIZE = 9


def _visible(request):
    qs = Post.objects.all() if request.user.is_staff else Post.objects.filter(is_published=True)
    return qs


def post_list(request):
    posts = Post.objects.filter(is_published=True)
    topic = request.GET.get("topic", "")
    q = request.GET.get("q", "").strip()

    counts = {value: posts.filter(category=value).count() for value, _ in Post.Category.choices}
    categories = [(v, label, counts[v]) for v, label in Post.Category.choices if counts[v]]
    total = posts.count()

    featured = None
    if not topic and not q:
        featured = posts.filter(is_featured=True).first()

    if topic in counts:
        posts = posts.filter(category=topic)
    else:
        topic = ""
    if q:
        posts = posts.filter(Q(title__icontains=q) | Q(excerpt__icontains=q) | Q(body__icontains=q))
    if featured:
        posts = posts.exclude(pk=featured.pk)

    page = Paginator(posts, PAGE_SIZE).get_page(request.GET.get("page"))
    return render(request, "blog/post_list.html", {
        "page": page, "featured": featured, "categories": categories,
        "total": total, "topic": topic, "q": q,
    })


def post_detail(request, slug):
    post = get_object_or_404(_visible(request), slug=slug)
    related = Post.objects.filter(is_published=True, category=post.category).exclude(pk=post.pk)[:3]
    if related.count() < 3:
        extra = Post.objects.filter(is_published=True).exclude(pk=post.pk).exclude(pk__in=[p.pk for p in related])
        related = list(related) + list(extra[: 3 - len(related)])
    return render(request, "blog/post_detail.html", {"post": post, "related": related})


def press_list(request):
    mentions = PressMention.objects.filter(is_published=True)
    return render(request, "blog/press_list.html", {"mentions": mentions})
