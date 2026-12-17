from django.db import migrations
from django.utils import timezone

SLUG = "code-secure-academy-is-now-african"

BODY = """Code Secure Academy started in Nigeria, with a simple goal: help people learn practical tech skills by building real things, with real guidance.

Today we're taking the next step. **Code Secure Academy is now an African technology learning and innovation ecosystem**, open to learners across the continent.

## Why Africa

Talent is everywhere in Africa. Access to good, practical training is not.

Many people learn alone, from scattered videos and playlists, and end up with nothing to show for it. Others can't find a structured path that fits their time, budget or level. That problem doesn't stop at any border, so neither should we.

Africa also has one of the youngest populations in the world, and more of the world's work is moving online every year. We want young Africans to be the ones building that future, not just using it.

## What this means for you

- **Learn from anywhere in Africa.** Our cohorts, live sessions, tutors and dashboard are all online. If you have a laptop and an internet connection, you can join.
- **The same four tracks.** Frontend Development, Backend Development, Cybersecurity and Graphic Design, each 8 weeks and project-first.
- **The same free tools.** [Free Tutorials](/tutorials/) and [Bug Hunt](/play/bug-hunt/) are open to everyone, no sign-up needed.
- **A bigger community.** You'll learn alongside people from different cities and countries, which means more ideas, more perspectives and more connections.

## What stays the same

Our team, our way of teaching and our focus on building real projects don't change. We're still a hands-on academy: you learn by doing, with guidance from people who build for a living.

Fees are currently charged in Nigerian Naira through Paystack. If you're outside Nigeria and run into any trouble paying, [contact us](/contact/) and we'll help you sort it out.

## The next cohort

Our next cohort starts on **February 1, 2027**, and enrollment closes on **January 30, 2027**. Wherever you are in Africa, there's a seat for you.

[Explore the tracks](/tracks/) and pick where you want to start.

## Help us spread the word

If you know someone in Ghana, Kenya, South Africa, Rwanda, Egypt or anywhere else on the continent who wants to get into tech, send them this post. Follow us on [X](https://x.com/CodeSecureAcad) for updates as we grow.

Born in Nigeria. Built for Africa. Let's build it together.
"""


def create(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    Post.objects.filter(is_featured=True).update(is_featured=False)
    Post.objects.update_or_create(
        slug=SLUG,
        defaults=dict(
            title="Code Secure Academy is now African: born in Nigeria, built for Africa",
            category="community",
            excerpt="We're opening Code Secure Academy to learners across Africa. Same four tracks, same hands-on cohorts, now for anyone on the continent with a laptop and an internet connection.",
            body=BODY,
            cover_image_url=f"https://www.codesecureacademy.com/static/img/blog/{SLUG}.png",
            author_name="Code Secure Academy Team",
            is_featured=True,
            is_published=True,
            published_at=timezone.now(),
        ),
    )


def remove(apps, schema_editor):
    apps.get_model("blog", "Post").objects.filter(slug=SLUG).delete()


class Migration(migrations.Migration):
    dependencies = [("blog", "0018_whats_new_december_2026")]
    operations = [migrations.RunPython(create, remove)]
