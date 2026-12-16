from django import template

from apps.cohorts.models import Track

register = template.Library()


@register.inclusion_tag("tutorials/_cta_banner.html")
def tutorial_cta_banner(category=None):
    """A quiet, always-present reminder on every free-tutorial page pointing
    back at the paid cohort it's a preview of — enroll if the matching
    track is open, join the waitlist if it isn't, or a generic nudge
    toward all tracks if this category has no matching track (e.g. App
    Development, Game Development — free-content-only categories).

    Matched by slug: tutorials.Category and cohorts.Track happen to share
    slugs for the three categories that do have a track (frontend, backend,
    cybersecurity) — see apps/tutorials/models.py's Category docstring for
    why they're otherwise unrelated taxonomies.
    """
    track = None
    if category is not None:
        # Tracks use underscores ("graphic_design"), tutorial categories hyphens.
        track = Track.objects.filter(
            slug__in=[category.slug, category.slug.replace("-", "_")], is_active=True
        ).first()

    cohort = track.next_cohort if track else None
    return {"track": track, "cohort": cohort}


# Short monogram + brand-ish colour per editor language, rendered as a small
# badge. Keeps the tutorials taxonomy on one consistent visual system (no
# emoji, no third-party logo files).
LANG_BADGES = {
    "html": ("HTML", "#e8622c"),
    "css": ("CSS", "#2f7dff"),
    "js": ("JS", "#e4c21b"),
    "react": ("RE", "#38bdf8"),
    "nextjs": ("NX", "#94a3b8"),
    "python": ("PY", "#3f7cc4"),
    "php": ("PHP", "#7a86b8"),
    "laravel": ("LV", "#f05340"),
    "sql": ("SQL", "#0ea5a4"),
    "flask": ("FL", "#8b9bb4"),
    "java": ("JV", "#e76f00"),
    "django": ("DJ", "#2ba977"),
    "linux": ("$_", "#64748b"),
    "dart": ("DT", "#1fa2e6"),
    "flutter": ("FT", "#3fb6f2"),
    "kotlin": ("KT", "#8b5cf6"),
    "swift": ("SW", "#f97316"),
    "c": ("C", "#5c6bc0"),
    "cpp": ("C++", "#4f7bd9"),
    "csharp": ("C#", "#9b4fd1"),
}


# Design courses use the CSS editor for live previews but shouldn't be
# labelled "CSS", so they get their own badge by subject slug.
SUBJECT_BADGES = {
    "design-principles": ("DP", "#ec4899"),
    "colour-theory": ("CO", "#f59e0b"),
    "typography": ("Aa", "#a855f7"),
    "layout-composition": ("LY", "#14b8a6"),
}


@register.inclusion_tag("tutorials/_lang_badge.html")
def lang_badge(subject, size="md"):
    lang = getattr(subject, "editor_language", "") or ""
    abbr, color = SUBJECT_BADGES.get(getattr(subject, "slug", ""), LANG_BADGES.get(lang, ("", "#2f7dff")))
    return {"abbr": abbr, "color": color, "size": size}
