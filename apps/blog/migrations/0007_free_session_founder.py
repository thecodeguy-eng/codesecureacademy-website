from django.db import migrations

OLD = "It covered the first steps of Frontend Development: HTML and CSS."
NEW = (
    "It covered the first steps of Frontend Development: HTML and CSS.\n\n"
    "The session was opened by our founder, Ugochukwu Victory Emmanuel, and led by our CTO and "
    "co-founder, Ibeawuchi C.N."
)


def add_founder(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    for post in Post.objects.filter(slug="our-free-frontend-cohort"):
        if "Ugochukwu Victory Emmanuel" not in post.body and OLD in post.body:
            post.body = post.body.replace(OLD, NEW, 1)
            post.save(update_fields=["body"])


class Migration(migrations.Migration):
    dependencies = [("blog", "0006_free_session_post")]
    operations = [migrations.RunPython(add_founder, migrations.RunPython.noop)]
