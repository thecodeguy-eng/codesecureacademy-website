from django.db import migrations
from django.db.models import Q

BASE = "https://www.codesecureacademy.com/static/img/blog/"
IMAGES = {
    "https://www.issuewire.com/code-secure-academy-unveils-four-core-tracks-integrated-marketplace-and-5000-founding-cohort-rate-1878587606222320": "press-issuewire.png",
    "https://www.openpr.com/news/4656700/code-secure-academy-unveils-four-core-tracks-integrated": "press-openpr.png",
    "https://www.africaisbuilding.com/products/codesecureacademy": "press-africa-is-building.png",
}


def set_images(apps, schema_editor):
    PressMention = apps.get_model("blog", "PressMention")
    for url, name in IMAGES.items():
        PressMention.objects.filter(url=url, image_url="").filter(Q(image="") | Q(image__isnull=True)).update(image_url=BASE + name)


class Migration(migrations.Migration):
    dependencies = [("blog", "0013_pressmention_image")]
    operations = [migrations.RunPython(set_images, migrations.RunPython.noop)]
