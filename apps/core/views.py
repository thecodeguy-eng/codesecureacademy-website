from django.contrib import messages
from django.core import signing
from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import redirect, render
from django.urls import reverse
from django.utils.http import url_has_allowed_host_and_scheme

from apps.cohorts.models import Track
from apps.courses.models import Course
from apps.marketplace.models import Listing
from apps.reviews.models import Review
from apps.tutorials.models import Article

from .forms import WaitlistSignupForm
from .models import FAQ, EmailOptOut, WaitlistSignup


def home(request):
    tracks = Track.objects.filter(is_active=True)
    reviews = Review.objects.filter(status=Review.Status.APPROVED).select_related("reviewer")[:20]
    faqs = FAQ.objects.all()[:5]
    waitlist_form = WaitlistSignupForm()
    return render(
        request,
        "core/home.html",
        {"tracks": tracks, "reviews": reviews, "faqs": faqs, "waitlist_form": waitlist_form},
    )


def join_general_waitlist(request):
    if request.method == "POST":
        email = request.POST.get("email", "").strip()
        form = WaitlistSignupForm(request.POST)
        if WaitlistSignup.objects.filter(email__iexact=email).exists():
            messages.success(request, "You're already on the waitlist, we'll email you when a track opens up.")
        elif form.is_valid():
            form.save()
            from apps.analytics.services import track

            track("waitlist_joined", email=email)
            messages.success(request, "You're on the waitlist, we'll email you when a track opens up.")
        else:
            messages.error(request, "Enter a valid email address to join the waitlist.")

    next_url = request.POST.get("next", "")
    if next_url and url_has_allowed_host_and_scheme(next_url, allowed_hosts={request.get_host()}):
        return redirect(next_url)
    return redirect("home")


def search(request):
    query = request.GET.get("q", "").strip()
    articles = courses = tracks = listings = []

    if query:
        articles = Article.objects.filter(
            Q(title__icontains=query) | Q(summary__icontains=query)
        ).select_related("subject", "subject__category")[:20]
        courses = Course.objects.filter(
            Q(title__icontains=query) | Q(description__icontains=query),
            status=Course.Status.ACTIVE,
        )[:20]
        tracks = Track.objects.filter(
            Q(name__icontains=query) | Q(tagline__icontains=query) | Q(description__icontains=query),
            is_active=True,
        )[:20]
        listings = Listing.objects.filter(
            Q(title__icontains=query) | Q(description__icontains=query),
            status=Listing.Status.ACTIVE,
        )[:20]

    return render(
        request,
        "core/search_results.html",
        {
            "query": query,
            "articles": articles,
            "courses": courses,
            "tracks": tracks,
            "listings": listings,
            "result_count": len(articles) + len(courses) + len(tracks) + len(listings),
        },
    )


def about(request):
    from .models import TeamMember

    reviews = Review.objects.filter(status=Review.Status.APPROVED).select_related("reviewer")[:20]
    team = TeamMember.objects.filter(is_active=True)
    return render(request, "core/about.html", {"reviews": reviews, "team": team})


def team_member(request, slug):
    from django.db.models import Q
    from django.shortcuts import get_object_or_404

    from apps.blog.models import Post
    from apps.blog.rendering import render_body

    from .models import TeamMember

    member = get_object_or_404(TeamMember, slug=slug, is_active=True)
    story_html = render_body(member.story)[0] if member.story.strip() else ""
    posts = []
    if member.blog_author_name:
        n = member.blog_author_name
        posts = list(
            Post.objects.filter(is_published=True)
            .filter(Q(author_name__icontains=n) | Q(co_author_name__icontains=n) | Q(body__icontains=n))
            .order_by("-published_at")[:6]
        )
    others = TeamMember.objects.filter(is_active=True).exclude(pk=member.pk)
    return render(
        request,
        "core/team_member.html",
        {"member": member, "story_html": story_html, "posts": posts, "others": others},
    )


def bug_hunt(request):
    return render(request, "core/bug_hunt.html")


def faq(request):
    faqs = FAQ.objects.all()
    return render(request, "core/faq.html", {"faqs": faqs})


def contact(request):
    return render(request, "core/contact.html")


def privacy_policy(request):
    return render(request, "core/privacy.html")


def terms_of_service(request):
    return render(request, "core/terms.html")


def cookie_policy(request):
    return render(request, "core/cookies.html")


def unsubscribe(request, token):
    """Link is a signed email (see apps.core.services.unsubscribe_url), not
    a database lookup — so it works even for waitlist-only addresses with
    no account, and can't be guessed/enumerated for someone else's email."""
    try:
        email = signing.loads(token, salt="email-unsubscribe", max_age=60 * 60 * 24 * 365)
    except signing.BadSignature:
        return render(request, "core/unsubscribe.html", {"invalid": True})

    EmailOptOut.objects.get_or_create(email=email)
    return render(request, "core/unsubscribe.html", {"email": email})


def robots_txt(request):
    blocked = ["/admin/", "/dashboard/", "/insights/", "/accounts/", "/pay/", "/r/"]
    lines = ["# Search and AI answer engines are welcome on public pages.", "User-agent: *"]
    lines += [f"Disallow: {p}" for p in blocked] + [""]
    for bot in ("GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot",
                "Claude-SearchBot", "Google-Extended", "Applebot-Extended", "CCBot"):
        lines += [f"User-agent: {bot}", "Allow: /"] + [f"Disallow: {p}" for p in blocked] + [""]
    origin = f"{request.scheme}://{request.get_host()}"
    lines += [f"Sitemap: {origin}/sitemap.xml", f"# LLM summary: {origin}/llms.txt"]
    return HttpResponse(chr(10).join(lines), content_type="text/plain")


def llms_txt(request):
    origin = f"{request.scheme}://{request.get_host()}"
    out = [
        "# Code Secure Academy",
        "",
        "> Practical, cohort-based tech training in Frontend Development, Backend Development, "
        "Cybersecurity and Graphic Design, built for learners across Africa. Students enroll in a track, join a "
        "cohort and learn by building.",
        "",
        "## Tracks and upcoming cohorts",
    ]
    for track in Track.objects.filter(is_active=True):
        line = f"- [{track.name}]({origin}{track.get_absolute_url()})"
        if track.tagline:
            line += f": {track.tagline}"
        out.append(line)
        cohort = track.next_cohort
        if cohort:
            out.append(
                f"  - Next cohort: starts {cohort.start_date:%B} {cohort.start_date.day}, {cohort.start_date.year}, ends {cohort.end_date:%B} {cohort.end_date.day}, {cohort.end_date.year}; "
                f"price NGN {cohort.price_naira:,.0f}; "
                f"{'enrollment open' if cohort.accepting_enrollment else 'currently full or closed'}."
            )
    out += ["", "## Frequently asked questions"]
    for f in FAQ.objects.all():
        out.append(f"- Q: {f.question}")
        out.append(f"  A: {' '.join(f.answer.split())}")
    out += [
        "",
        "## Key pages",
        f"- [Home]({origin}/)",
        f"- [About]({origin}{reverse('about')})",
        f"- [FAQ]({origin}{reverse('faq')})",
        f"- [Contact]({origin}{reverse('contact')})",
        "",
    ]
    return HttpResponse("\n".join(out), content_type="text/plain; charset=utf-8")


def error_404(request, exception=None):
    return render(request, "404.html", status=404)


def error_500(request):
    return render(request, "500.html", status=500)
