from django.db import migrations
from django.utils import timezone

SLUG = "whats-new-on-csa-december-2026"

BODY = """You don't learn tech by watching. You learn it by trying, breaking things and fixing them. So this month we turned the Code Secure Academy website into a place where you can do exactly that, for free, with no sign-up.

Here's everything that's new, and the fastest way to try each one.

## 1. Bug Hunt: can you spot the mistake before the clock runs out?

Our free game now covers all four tracks: **Frontend, Backend, Cybersecurity and Graphic Design**, plus a Mixed mode for a bit of everything.

You get a small piece of code, a config, a suspicious email or a design. Find what's wrong before the timer ends, then see why it matters and how to fix it.

- **65,000+ unique rounds**, so replays never feel the same
- **Quick run** (8 rounds), **Survival** (3 lives, endless) and a **Daily challenge** that's the same for everyone
- Streaks, a 50/50 hint, rank titles and 11 badges to unlock
- Share your result on X and challenge your friends

It's now right in the main menu. [Play Bug Hunt](/play/bug-hunt/) and see how many you can catch.

## 2. Graphic Design lessons with a drag-and-drop canvas

Graphic Design is now part of our Free Tutorials: **4 courses and 24 lessons** on design principles, colour theory, typography, and layout and composition.

And no, you won't be reading code. Every lesson has a real design canvas: drag things around, change colours and fonts, fix the layout, then download your design as a PNG. Select any text and a contrast checker tells you instantly if people can actually read it.

[Start the Graphic Design path](/tutorials/graphic-design/)

## 3. Free Tutorials, rebuilt

All our free lessons got an upgrade:

- **Search every lesson** from one box
- **Progress tracking**, so you can pick up where you left off on the same device
- A **live code editor** on every coding lesson, with a console to see your output
- A clear syllabus for each course, so you know what's coming next

[Browse the Free Tutorials](/tutorials/)

## 4. Try every track right on the homepage

Not sure which track is for you? Our homepage now has a **track studio**. Switch between Design, Frontend, Backend and Security and play with a small, real example of each.

Our favourite: the **password lab** in the Security tab. Type a password and watch how long an attacker would need to crack it. Then press **Generate one** to get a strong passphrase. (Spoiler: "password123" doesn't last long.)

[Open the track studio](/)

## 5. A smoother sign-up

Creating an account now takes less than a minute, with Google or email. Once you're in, you can enroll in a cohort, and your dashboard keeps your lessons, live sessions and progress in one place.

[Create your free account](/accounts/signup/)

## 6. Our story, in one place

- The [blog](/blog/) now covers our events, like our first free pre-cohort session and our X Space with over 100 people live
- The [press page](/press/) collects where we've been featured
- We're proud to partner with the **Interswitch Developer Community, FUTO**

## What's next: the February cohort

Everything above is free, and it's a small taste of how we teach: practical, hands-on and project-first.

If you want to go further, our next cohort starts on **February 1, 2027**. That's 8 weeks of live, tutor-led learning in Frontend, Backend, Cybersecurity or Graphic Design, and you finish with real projects you can show.

> Enrollment closes on January 30, 2027. Seats are limited.

[Explore the tracks and enroll](/tracks/)

Tried something new? Tell us what you think on [X](https://x.com/CodeSecureAcad). And if you beat the daily Bug Hunt, we want to see your score.
"""


def create(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    Post.objects.update_or_create(
        slug=SLUG,
        defaults=dict(
            title="What's new on CSA: games, playgrounds and free lessons to try today",
            category="product",
            excerpt="Bug Hunt across all four tracks, drag-and-drop design lessons, a rebuilt Free Tutorials, a track studio on the homepage and more. All free, no sign-up.",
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
    dependencies = [("blog", "0017_bug_hunt_v2_post")]
    operations = [migrations.RunPython(create, remove)]
