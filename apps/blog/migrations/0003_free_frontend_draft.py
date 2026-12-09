from django.db import migrations


BODY = """DRAFT: fill in the three [bracketed] details from your own records, then tick "Is published" in the admin.

Before we opened our first paid cohort, we invited people to experience Code Secure Academy for free. The first free pre-cohort session was in Frontend Development: free entry, bring a laptop, and learn by building.

## Why we ran it

Code Secure Academy exists to turn beginners into builders who ship real projects. We do not sell video libraries. We sell seats in active cohorts that finish real, working software. A free session is the best way to let you see how that feels before you commit.

## What happened

The session was opened by our founder and led by our CTO. [Add the date, the venue or platform, and roughly how many people joined.]

[Add what was covered. Our Frontend track teaches HTML, CSS, JavaScript and React, so mention which parts of that people worked on in the session.]

## What we learned

[Add two or three honest takeaways, for example what beginners found hardest, what they enjoyed, what we will change.]

## What's next

The free sessions continue across our other tracks: Backend Development, Cybersecurity and Graphic Design. Our next 8-week cohort starts on **February 1, 2027**, with enrollment closing on January 30, 2027.

If the Frontend session left you curious, the best next step is to pick a track and secure your seat, or start with our free browser-based tutorials while you decide.
"""


def update(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    Post.objects.filter(slug="our-free-frontend-cohort", body__startswith="DRAFT:").update(
        title="Our free Frontend session: what we did and what we learned",
        excerpt="A look back at the free Frontend session we ran before our first cohort, and what comes next.",
        body=BODY,
    )


class Migration(migrations.Migration):
    dependencies = [("blog", "0002_seed_posts")]
    operations = [migrations.RunPython(update, migrations.RunPython.noop)]
