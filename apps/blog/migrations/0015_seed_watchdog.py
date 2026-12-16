import datetime

from django.db import migrations


def seed(apps, schema_editor):
    PressMention = apps.get_model("blog", "PressMention")
    PressMention.objects.get_or_create(
        url="https://www.watchdogng.com/2026/10/code-secure-tech-academy-opens-first-cohort-for-young-learners/",
        defaults=dict(
            outlet="Watchdog Nigeria",
            kind="article",
            title="Code-Secure Tech Academy Opens First Cohort For Young Learners",
            summary="Watchdog Nigeria reports the launch of our founding cohort: four online, tutor-led tracks in Frontend, Backend, Graphic Design and Cybersecurity.",
            image_url="https://www.codesecureacademy.com/static/img/blog/press-watchdog.png",
            published_on=datetime.date(2026, 10, 30),
        ),
    )


class Migration(migrations.Migration):
    dependencies = [("blog", "0014_press_images")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
