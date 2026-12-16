from django.db import migrations

FOUNDER_STORY = """## Why he started Code Secure Academy

Victory studied Information Technology at the Federal University of Technology Owerri, where he built and secured many real projects.

When he was learning tech himself, he noticed that people who had been in the field for years were still relying on gigs or struggling to find work. That led him to a question he couldn't leave alone: **what next after learning?**

Code Secure Academy is his answer. It's a place to learn alongside others, build real projects, and leave knowing how to turn your skills into income, with security built into everything you make.

## What he does at CSA

As Founder and Academy Director, Victory sets the direction of the academy: the four tracks, the cohorts, the community and the partnerships that open doors for learners.

His own focus is ethical hacking and cybersecurity, which is why security runs through every track at CSA, not only the Cybersecurity one.

> Learning should not be limited by financial barriers, and growth should not end at graduation.
"""

CTO_STORY = """## Building the academy's platform

Ibeawuchi is a full stack developer, mostly in Django, and the co-founder and CTO of Code Secure Academy. He believes in what CSA is building and owns the technical side of making it work: the website, the learner dashboard, the free tutorials and the tools learners practise with.

## Teaching

He taught CSA's first free pre-cohort session: after a quick introduction, the group went straight into the browser and wrote HTML and CSS live, in the same editor learners use on our website.

> There's something about watching someone understand code for the first time that never gets old.

## Building things people use

Before and alongside CSA, he has built websites and platforms for real people: a departmental portal, a clinic's website, an online voting system, a news platform and an online storefront. You can see them below.
"""


def seed(apps, schema_editor):
    TeamMember = apps.get_model("core", "TeamMember")
    TeamMember.objects.update_or_create(
        slug="ugochukwu-victory-emmanuel",
        defaults=dict(
            name="Ugochukwu Victory Emmanuel",
            role="Founder and Academy Director",
            short_title="Founder",
            photo_static="img/team/founder.jpg",
            intro="Victory is the founder and Academy Director of Code Secure Academy, focused on ethical hacking and cybersecurity.",
            story=FOUNDER_STORY,
            focus="Cybersecurity, Ethical hacking, Academy direction",
            highlights=(
                "2024 | Started Code Secure Academy as a community group\n"
                "2026 | Launched the academy publicly with four tracks\n"
                "Dec 2026 | Opened our first free pre-cohort session\n"
                "Dec 12, 2026 | Hosted our X Space with IEEE FUTO, with over 100 people live"
            ),
            blog_author_name="Ugochukwu Victory",
            order=1,
        ),
    )
    TeamMember.objects.update_or_create(
        slug="ibeawuchi-cn",
        defaults=dict(
            name="Ibeawuchi C.N.",
            role="Co-Founder and Chief Technology Officer",
            short_title="Co-Founder · CTO",
            photo_static="img/team/co-founder.jpg",
            intro="Ibeawuchi is a full stack developer, mostly in Django, and the co-founder and CTO of Code Secure Academy. He owns the technical side of making it work.",
            story=CTO_STORY,
            focus="Django, Full stack development, Platform",
            highlights=(
                "2026 | Co-founded Code Secure Academy and leads its platform\n"
                "Dec 2026 | Taught our first free pre-cohort session: HTML and CSS, live\n"
                "Dec 2026 | Launched Bug Hunt across four tracks and the rebuilt Free Tutorials"
            ),
            links=(
                "FUTO BME departmental portal | https://futobme.vercel.app\n"
                "CrestCare Medical Centre website | https://crestcaremedicalcenter.vercel.app/\n"
                "Departmental voting system | https://github.com/AlphaGL/Nabes-bme-election-site\n"
                "NextMedia news platform | https://nextmediahq.net\n"
                "Princess Pure Honey storefront | https://princesspurehoney.vercel.app"
            ),
            blog_author_name="Ibeawuchi",
            order=2,
        ),
    )


def unseed(apps, schema_editor):
    apps.get_model("core", "TeamMember").objects.filter(slug__in=["ugochukwu-victory-emmanuel", "ibeawuchi-cn"]).delete()


class Migration(migrations.Migration):
    dependencies = [("core", "0014_teammember")]
    operations = [migrations.RunPython(seed, unseed)]
