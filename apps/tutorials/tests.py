from django.test import TestCase, override_settings

from .models import Article, Category


@override_settings(
    SECURE_SSL_REDIRECT=False,
    STORAGES={
        "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
        "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
    },
)
class TutorialsV2Tests(TestCase):
    def test_hub_has_search_index_and_paths(self):
        r = self.client.get("/tutorials/")
        self.assertEqual(r.status_code, 200)
        self.assertContains(r, 'id="tut-index"')
        self.assertContains(r, 'id="tut-search-input"')
        self.assertContains(r, "Graphic Design")

    def test_graphic_design_path_seeded(self):
        cat = Category.objects.get(slug="graphic-design")
        self.assertEqual(cat.subjects.count(), 4)
        self.assertEqual(Article.objects.filter(subject__category=cat).count(), 24)
        r = self.client.get("/tutorials/graphic-design/")
        self.assertContains(r, "Colour Theory")
        self.assertContains(r, "Typography")

    def test_design_lesson_uses_canvas_not_code(self):
        r = self.client.get("/tutorials/graphic-design/colour-theory/contrast-and-accessibility/")
        self.assertEqual(r.status_code, 200)
        self.assertContains(r, "data-design-canvas")
        self.assertContains(r, "design-canvas.js")
        self.assertNotContains(r, "data-code-editor")
        self.assertContains(r, "design canvas below")
        self.assertContains(r, "tut-side-list")
        self.assertContains(r, "Lesson 4 of 6")

    def test_non_live_subject_shows_read_only_example(self):
        a = Article.objects.filter(subject__slug="python").exclude(example_code="").first()
        r = self.client.get(a.get_absolute_url())
        self.assertNotContains(r, "data-design-canvas")
        self.assertContains(r, "data-code-view")
        self.assertNotContains(r, "data-code-editor")

    def test_course_page_has_timeline(self):
        r = self.client.get("/tutorials/frontend/html/")
        self.assertContains(r, "tut-timeline")
        self.assertContains(r, "data-tut-lessons")
