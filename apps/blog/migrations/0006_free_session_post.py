from django.db import migrations

BODY = """There is something about watching someone understand code for the first time that never gets old. On the night of our first free pre-cohort session, our CTO got to experience that from the teaching side of the screen.

## What the session was

This was the first of our free pre-cohort sessions, a live class on Google Meet for anyone curious about learning tech, with no payment and no experience needed. It covered the first steps of Frontend Development: HTML and CSS.

## We built, not just talked

After a quick introduction, we went straight into the browser. Learners wrote HTML and CSS live, using the same editor that powers the Free Tutorials on our website. The lesson walked through how an element is structured with tags and attributes, how CSS rules are written as properties and values, and the different ways to attach CSS to a page and why one of them wins in real projects.

Instead of watching slides, everyone had something on screen to change, run and see working. That is how we teach in every cohort: you learn by building.

## Why we run free sessions

Code Secure Academy exists to turn beginners into builders who ship real projects. A free session lets you feel how we teach before you decide anything. It also shows people that coding is something they can do.

> The best part of teaching is helping someone discover that they can do it too.

## What's next

This was only the first session. Backend Development, Cybersecurity and Graphic Design sessions are still to come.

Our next 8-week cohort starts on **February 1, 2027**, and enrollment closes on January 30, 2027. While you decide, you can try the same editor yourself in our free tutorials.

Follow our social pages so you do not miss the next free session.
"""


def update(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    Post.objects.filter(slug="our-free-frontend-cohort").update(
        title="Our first free pre-cohort session: writing HTML and CSS live",
        excerpt="We opened our free pre-cohort sessions with a live Frontend class where learners wrote HTML and CSS in the browser and saw it work.",
        body=BODY,
        author_name="Ibeawuchi C.N.",
        author_role="CTO and Co-Founder",
        is_published=True,
    )


class Migration(migrations.Migration):
    dependencies = [("blog", "0005_seed_press")]
    operations = [migrations.RunPython(update, migrations.RunPython.noop)]
