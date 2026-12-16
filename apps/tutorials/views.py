from django.db.models import Count, Prefetch
from django.shortcuts import get_object_or_404, render
from django.utils.html import strip_tags

from .models import Article, Category, Subject


def _read_minutes(article):
    """Rough reading-plus-practice time: ~180 words a minute for the prose,
    plus a little for working through the example code."""
    words = len(strip_tags(article.body or "").split())
    code_lines = len((article.example_code or "").splitlines())
    return max(1, round(words / 180 + code_lines / 25))


def _active_subjects():
    return Subject.objects.filter(is_active=True).annotate(lesson_count=Count("articles"))


def category_list(request):
    categories = list(
        Category.objects.filter(is_active=True).prefetch_related(
            Prefetch("subjects", queryset=_active_subjects(), to_attr="active_subjects")
        )
    )
    for c in categories:
        c.lesson_total = sum(s.lesson_count for s in c.active_subjects)

    # Small client-side search index: every subject and lesson, so search is
    # instant and needs no server round-trip.
    articles = Article.objects.filter(
        subject__is_active=True, subject__category__is_active=True
    ).select_related("subject__category")
    index = [
        {"t": a.title, "s": a.subject.name, "c": a.subject.category.name, "u": a.get_absolute_url(), "id": a.pk,
         "l": a.subject.editor_language}
        for a in articles
    ]
    subjects_flat = [s for c in categories for s in c.active_subjects]
    index += [
        {"t": s.name, "s": "Course", "c": "", "u": s.get_absolute_url(),
         "l": s.editor_language, "k": "subject", "n": s.lesson_count}
        for s in subjects_flat
    ]
    return render(
        request,
        "tutorials/category_list.html",
        {
            "categories": categories,
            "search_index": index,
            "lesson_total": len(articles),
            "subject_total": len(subjects_flat),
        },
    )


def subject_list(request, category_slug):
    category = get_object_or_404(Category, slug=category_slug, is_active=True)
    subjects = list(
        category.subjects.filter(is_active=True)
        .annotate(lesson_count=Count("articles"))
        .prefetch_related(Prefetch("articles", queryset=Article.objects.only("id", "subject_id"), to_attr="lesson_ids"))
    )
    for s in subjects:
        s.lesson_id_list = ",".join(str(a.pk) for a in s.lesson_ids)
    return render(
        request,
        "tutorials/subject_list.html",
        {"category": category, "subjects": subjects, "lesson_total": sum(s.lesson_count for s in subjects)},
    )


def article_list(request, category_slug, subject_slug):
    category = get_object_or_404(Category, slug=category_slug, is_active=True)
    subject = get_object_or_404(Subject, slug=subject_slug, category=category, is_active=True)
    articles = list(subject.articles.all())
    for a in articles:
        a.minutes = _read_minutes(a)
    return render(
        request,
        "tutorials/article_list.html",
        {
            "category": category,
            "subject": subject,
            "articles": articles,
            "total_minutes": sum(a.minutes for a in articles),
            "lesson_id_list": ",".join(str(a.pk) for a in articles),
        },
    )


def article_detail(request, category_slug, subject_slug, article_slug):
    category = get_object_or_404(Category, slug=category_slug, is_active=True)
    subject = get_object_or_404(Subject, slug=subject_slug, category=category, is_active=True)
    article = get_object_or_404(Article, subject=subject, slug=article_slug)

    ordered = list(subject.articles.all())
    index = ordered.index(article) if article in ordered else -1
    prev_article = ordered[index - 1] if index > 0 else None
    next_article = ordered[index + 1] if 0 <= index < len(ordered) - 1 else None

    from apps.courses.models import Course

    related_courses = Course.objects.filter(related_subject=subject, status=Course.Status.ACTIVE)

    return render(
        request,
        "tutorials/article_detail.html",
        {
            "category": category,
            "subject": subject,
            "article": article,
            "lessons": ordered,
            "lesson_number": index + 1,
            "lesson_total": len(ordered),
            "lesson_id_list": ",".join(str(a.pk) for a in ordered),
            "read_minutes": _read_minutes(article),
            "prev_article": prev_article,
            "next_article": next_article,
            "related_courses": related_courses,
        },
    )
