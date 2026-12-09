from django.db import migrations, models


def set_byline(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    Post.objects.filter(slug="our-free-frontend-cohort").update(
        author_name="Ugochukwu Victory Emmanuel", author_role="Founder",
        co_author_name="Ibeawuchi C.N.", co_author_role="CTO and Co-Founder",
    )


class Migration(migrations.Migration):
    dependencies = [("blog", "0007_free_session_founder")]
    operations = [
        migrations.AddField("post", "co_author_name", models.CharField(blank=True, help_text="Optional second name shown in the byline.", max_length=100)),
        migrations.AddField("post", "co_author_role", models.CharField(blank=True, max_length=100)),
        migrations.RunPython(set_byline, migrations.RunPython.noop),
    ]
