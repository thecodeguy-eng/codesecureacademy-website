from django.db import migrations
from django.utils import timezone


def seed(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    now = timezone.now()
    posts = [
        dict(
            slug="cohort-dates-moved-to-february-1-2027",
            title="Our cohort dates have moved to February 1, 2027",
            category="events", is_featured=True, is_published=True,
            excerpt="The next Code Secure Academy cohort now starts on February 1, 2027. Here is the new schedule and what it means for you.",
            body="""We have moved the start of our next cohort. The new dates give you more time to choose a track and secure your seat.

## The new schedule

- **Enrollment closes:** January 30, 2027
- **Cohort starts:** February 1, 2027
- **Cohort ends:** March 26, 2027 (8 weeks)

The cohort was previously due to start on December 1, 2026, with enrollment closing on November 30, 2026.

## What this means for you

If you already enrolled, your seat is still yours and nothing else changes. If you have been thinking about joining, you now have extra time to decide.

## Which tracks can you join?

We teach four tracks: Frontend Development, Backend Development, Cybersecurity and Graphic Design. Each one is hands-on and built around projects you can show to employers and clients.

## Questions?

Reply to any of our emails or message us on WhatsApp, and we will help you pick a track or sort out your enrollment.""",
        ),
        dict(
            slug="whats-new-on-the-code-secure-academy-website",
            title="What's new on the Code Secure Academy website",
            category="product", is_published=True,
            excerpt="A blog, clearer privacy and terms pages, a refreshed footer and better visibility in search and AI answers.",
            body="""We have been improving the website so it is easier to use and easier to trust. Here is what changed.

## A blog

You are reading it. This is where we will share events we have run, partnerships and what they mean for students, product updates and practical guides. You can filter by topic, search posts, and follow along with the RSS feed.

## Clearer privacy and terms

We rewrote our Privacy Policy and Terms of Service in plain language, with a table of contents, short summaries at the top and sections on schedule changes, payments, refunds and your data rights.

## A refreshed footer

The footer now groups everything into Learn, Resources, Company and Legal, so it is quicker to find the page you need.

## Easier to find

Our pages now carry structured information about our tracks, cohort dates and FAQs, so search engines and AI assistants can give accurate answers about Code Secure Academy.

## Tell us what you want next

Missing something? Message us on WhatsApp or through the contact page, and your idea could be in the next update.""",
        ),
        dict(
            slug="our-free-frontend-cohort",
            title="Our free frontend cohort: what we did and what we learned",
            category="events", is_published=False,
            excerpt="A look back at the free Frontend cohort we ran, who joined, what they built and what comes next.",
            body="""DRAFT: replace the [bracketed] parts with real details, then tick "Is published" in the admin.

## Why we ran a free cohort

[Explain the goal: give people a no-cost way to start, test the format, build the community.]

## Who joined

[Number of students, where they came from, their experience level.]

## What they built

[Projects, demo day, highlights. Add photos by uploading a cover image.]

## What we learned

[Two or three honest lessons that shaped how we run paid cohorts.]

## What's next

Our next cohort starts on February 1, 2027. [Add a line about how free-cohort graduates can continue.]""",
        ),
        dict(
            slug="partnering-with-interswitch",
            title="Partnering with Interswitch: what it means for our students",
            category="partnerships", is_published=False,
            excerpt="Why we partnered with Interswitch and how it helps students learn, build and get opportunities.",
            body="""DRAFT: confirm the details of the partnership with the team, replace the [bracketed] parts, then tick "Is published" in the admin.

## About the partnership

[One or two sentences on what the partnership is and how it started.]

## How it helps students

- [Benefit 1, for example mentorship, access or opportunities]
- [Benefit 2]
- [Benefit 3]

## What happens next

[Timeline, programmes or events planned with Interswitch.]

## A word from our founder

> [Short quote from Victory on why this matters.]

Want to be part of it? [Add the call to action, for example enrolling in the next cohort.]""",
        ),
    ]
    for i, p in enumerate(posts):
        Post.objects.get_or_create(slug=p["slug"], defaults={**p, "published_at": now - timezone.timedelta(minutes=i)})


def unseed(apps, schema_editor):
    apps.get_model("blog", "Post").objects.filter(slug__in=[
        "cohort-dates-moved-to-february-1-2027", "whats-new-on-the-code-secure-academy-website",
        "our-free-frontend-cohort", "partnering-with-interswitch",
    ]).delete()


class Migration(migrations.Migration):
    dependencies = [("blog", "0001_initial")]
    operations = [migrations.RunPython(seed, unseed)]
