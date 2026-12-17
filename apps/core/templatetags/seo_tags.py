"""JSON-LD structured data for search and answer engines (AEO/SEO).

Each tag renders a <script type="application/ld+json"> block built from the
live database, so facts such as cohort dates and prices never drift out of
date when an admin edits them.
"""
import json

from django import template
from django.conf import settings
from django.templatetags.static import static
from django.utils.html import strip_tags
from django.utils.safestring import mark_safe

register = template.Library()

SITE_NAME = "Code Secure Academy"


def _render(data):
    # Escape "<" so a stray "</script>" in admin-entered text can't break out.
    payload = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")
    return mark_safe(f'<script type="application/ld+json">{payload}</script>')


def _origin(request):
    return f"{request.scheme}://{request.get_host()}"


def _same_as():
    urls = [
        getattr(settings, "FACEBOOK_URL", ""),
        getattr(settings, "INSTAGRAM_URL", ""),
        getattr(settings, "X_URL", ""),
        getattr(settings, "WHATSAPP_CHANNEL_URL", ""),
    ]
    return [u for u in urls if u]


@register.simple_tag(takes_context=True)
def organization_jsonld(context):
    request = context["request"]
    origin = _origin(request)
    data = [
        {
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            "@id": f"{origin}/#organization",
            "name": SITE_NAME,
            "url": origin + "/",
            "logo": origin + static("img/logo.png"),
            "description": (
                "Practical, cohort-based tech training in Frontend Development, "
                "Backend Development, Cybersecurity and Graphic Design, built for learners across Africa."
            ),
            "areaServed": {"@type": "Place", "name": "Africa"},
            "sameAs": _same_as(),
        },
        {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": f"{origin}/#website",
            "name": SITE_NAME,
            "url": origin + "/",
            "publisher": {"@id": f"{origin}/#organization"},
        },
    ]
    return _render(data)


@register.simple_tag
def faq_jsonld(faqs):
    items = [
        {
            "@type": "Question",
            "name": f.question,
            "acceptedAnswer": {"@type": "Answer", "text": strip_tags(f.answer)},
        }
        for f in faqs
    ]
    if not items:
        return ""
    return _render({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": items})


@register.simple_tag(takes_context=True)
def course_jsonld(context, track):
    request = context["request"]
    origin = _origin(request)
    course = {
        "@context": "https://schema.org",
        "@type": "Course",
        "name": track.name,
        "description": strip_tags(track.description or track.tagline or track.name),
        "url": origin + track.get_absolute_url(),
        "provider": {"@type": "EducationalOrganization", "name": SITE_NAME, "url": origin + "/"},
        "inLanguage": "en",
    }
    if track.display_cover_image:
        course["image"] = track.display_cover_image
    if track.highlight_list:
        course["teaches"] = track.highlight_list

    cohort = track.next_cohort
    if cohort:
        weeks = max((cohort.end_date - cohort.start_date).days // 7, 1)
        course["hasCourseInstance"] = {
            "@type": "CourseInstance",
            "courseMode": "online",
            "startDate": cohort.start_date.isoformat(),
            "endDate": cohort.end_date.isoformat(),
            "courseWorkload": f"P{weeks}W",
            "offers": {
                "@type": "Offer",
                "category": "Paid",
                "price": f"{cohort.price_naira:.2f}",
                "priceCurrency": "NGN",
                "url": origin + track.get_absolute_url(),
                "availability": (
                    "https://schema.org/InStock"
                    if cohort.accepting_enrollment
                    else "https://schema.org/SoldOut"
                ),
            },
        }
    return _render(course)


@register.simple_tag(takes_context=True)
def blogposting_jsonld(context, post):
    request = context["request"]
    origin = _origin(request)
    data = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": post.title,
        "description": post.excerpt,
        "datePublished": post.published_at.isoformat(),
        "dateModified": post.updated_at.isoformat(),
        "mainEntityOfPage": origin + post.get_absolute_url(),
        "author": [{"@type": "Person", "name": n} for n in (post.author_name, post.co_author_name) if n],
        "publisher": {"@id": f"{origin}/#organization"},
        "articleSection": post.get_category_display(),
    }
    image = post.display_cover_image
    if image:
        data["image"] = image if image.startswith("http") else origin + image
    return _render(data)
