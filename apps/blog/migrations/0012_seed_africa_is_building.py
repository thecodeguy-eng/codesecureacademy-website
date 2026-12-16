import datetime

from django.db import migrations


def seed(apps, schema_editor):
    PressMention = apps.get_model("blog", "PressMention")
    PressMention.objects.get_or_create(
        url="https://www.africaisbuilding.com/products/codesecureacademy",
        defaults=dict(
            outlet="Africa Is Building",
            kind="listing",
            title="Code Secure Academy | Africa Is Building",
            summary="Listed in the Education category of Africa Is Building, a directory of software built in Africa and the founders shipping it.",
            published_on=datetime.date(2026, 12, 16),
        ),
    )


class Migration(migrations.Migration):
    dependencies = [("blog", "0011_pressmention_kind_listing")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
