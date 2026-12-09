import datetime

from django.db import migrations


def seed(apps, schema_editor):
    PressMention = apps.get_model("blog", "PressMention")
    day = datetime.date(2026, 10, 11)
    for outlet, url in [
        ("IssueWire", "https://www.issuewire.com/code-secure-academy-unveils-four-core-tracks-integrated-marketplace-and-5000-founding-cohort-rate-1878587606222320"),
        ("OpenPR", "https://www.openpr.com/news/4656700/code-secure-academy-unveils-four-core-tracks-integrated"),
    ]:
        PressMention.objects.get_or_create(url=url, defaults=dict(
            outlet=outlet,
            kind="press_release",
            title="Code Secure Academy Unveils Four Core Tracks, Integrated Marketplace, and ₦5,000 Founding Cohort Rate",
            summary="Launch announcement for our four tracks (Frontend, Backend, Cybersecurity and Graphic Design), our project-first 8-week cohorts and the CSA Marketplace.",
            published_on=day,
        ))


class Migration(migrations.Migration):
    dependencies = [("blog", "0004_pressmention")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
