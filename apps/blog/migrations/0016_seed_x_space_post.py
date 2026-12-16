from django.db import migrations
from django.utils import timezone

SLUG = "x-space-whats-next-after-learning-a-tech-skill"

BODY = """On Saturday, December 12, we hosted a live X Space called **What's Next After Learning a Tech Skill?**, together with the **IEEE FUTO Student Branch**. More than 100 people joined us live.

Learning a skill is a big step. The question many learners ask next is: what now? We wanted to answer it with people who are building in tech, not only with advice from us.

## Why we ran it

We bring learners, builders and founders together in one conversation about practical experience, opportunities, entrepreneurship and growth in tech. Our goal was to help people see the road after the first lessons, so that learning a skill leads somewhere.

## Who was on the Space

- **Host:** Ugochukwu Victory, CEO of Code Secure Academy.
- **Co-host:** Onyedikachi Kalu, Chairperson of the IEEE FUTO Student Branch.
- **Speaker:** Ahiakwo John, Founder of Threndin Tech.
- **Speaker:** Peter Awotundun, Founder of Sendly AI.

## Our partnership with IEEE FUTO

This event was a partnership with the IEEE Federal University of Technology Owerri (FUTO) Student Branch. Student communities and training programmes reach many of the same people, so working together lets us put useful conversations in front of more learners. We are glad to have partnered with them, and we hope to do more together.

## Over 100 people joined live

Thank you to everyone who came, listened and took part. A room of more than 100 people on a Saturday evening shows how many learners want clear, honest conversations about what comes after the course.

## What's next for you

If you missed the Space, you do not have to wait for the next one to keep going:

- Try our free tools: [play Bug Hunt](/play/bug-hunt/) or [practise in the Free Tutorials](/tutorials/).
- [Explore our tracks](/tracks/) in Frontend, Backend, Cybersecurity and Graphic Design.
- Join the next cohort, which starts on **February 1, 2027**.

Follow us on X to hear about the next Space.
"""


def seed(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    Post.objects.get_or_create(
        slug=SLUG,
        defaults=dict(
            title="What's Next After Learning a Tech Skill? Our X Space with IEEE FUTO",
            category="events",
            excerpt="More than 100 people joined our live X Space with the IEEE FUTO Student Branch to talk about experience, opportunities, entrepreneurship and growth in tech.",
            body=BODY,
            cover_image_url=f"https://www.codesecureacademy.com/static/img/blog/{SLUG}.png",
            author_name="Code Secure Academy Team",
            is_published=True,
            published_at=timezone.now(),
        ),
    )


def unseed(apps, schema_editor):
    apps.get_model("blog", "Post").objects.filter(slug=SLUG).delete()


class Migration(migrations.Migration):
    dependencies = [("blog", "0015_seed_watchdog")]
    operations = [migrations.RunPython(seed, unseed)]
