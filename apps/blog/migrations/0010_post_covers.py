from django.db import migrations

BASE = "https://www.codesecureacademy.com/static/img/blog/"
COVERS = {
    "cohort-dates-moved-to-february-1-2027": "cohort-dates-moved-to-february-1-2027.png",
    "whats-new-on-the-code-secure-academy-website": "whats-new-on-the-code-secure-academy-website.png",
    "our-free-frontend-cohort": "our-free-frontend-cohort.png",
    "bug-hunt-find-the-security-bug": "bug-hunt-find-the-security-bug.png",
}


def set_covers(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    for slug, name in COVERS.items():
        Post.objects.filter(slug=slug, cover_image_url="", cover_image="").update(cover_image_url=BASE + name)


class Migration(migrations.Migration):
    dependencies = [("blog", "0009_bug_hunt_post")]
    operations = [migrations.RunPython(set_covers, migrations.RunPython.noop)]
