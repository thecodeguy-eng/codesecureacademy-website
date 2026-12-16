from django.test import TestCase, override_settings
from django.utils import timezone

from .models import Post
from .rendering import render_body


@override_settings(STORAGES={
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
})
class BlogTests(TestCase):
    def test_renderer_escapes_html_and_builds_toc(self):
        html, toc = render_body("## Hi\n\n<script>x</script> **b** [a](https://e.com)\n\n- one\n- two")
        self.assertNotIn("<script>", html)
        self.assertIn("<strong>b</strong>", html)
        self.assertIn('<ul><li>one</li><li>two</li></ul>', html)
        self.assertEqual(toc, [("hi", "Hi")])

    def test_pages_and_draft_visibility(self):
        live = Post.objects.get(slug="cohort-dates-moved-to-february-1-2027")
        draft = Post.objects.get(slug="partnering-with-interswitch")
        r = self.client.get("/blog/", secure=True)
        self.assertContains(r, live.title)
        self.assertNotContains(r, draft.title)
        self.assertEqual(self.client.get(draft.get_absolute_url(), secure=True).status_code, 404)
        r = self.client.get(live.get_absolute_url(), secure=True)
        self.assertContains(r, "BlogPosting")
        self.assertContains(self.client.get("/blog/?q=schedule", secure=True), live.title)
        self.assertEqual(self.client.get("/blog/rss.xml", secure=True).status_code, 200)
        self.assertContains(self.client.get("/sitemap.xml", secure=True), "/blog/")

    def test_legal_pages_and_footer(self):
        for url in ("/privacy-policy/", "/terms-of-service/"):
            r = self.client.get(url, secure=True)
            self.assertContains(r, "On this page")
            self.assertContains(r, "footer-cta")
            self.assertNotContains(r, "Template notice")

    def test_press_page(self):
        r = self.client.get("/press/", secure=True)
        self.assertContains(r, "IssueWire")

    def test_aeo_files(self):
        from apps.core.models import FAQ

        FAQ.objects.create(question="How long is a cohort?", answer="8 weeks.")
        r = self.client.get("/robots.txt", secure=True)
        self.assertContains(r, "GPTBot")
        self.assertContains(r, "Disallow: /insights/")
        self.assertContains(self.client.get("/llms.txt", secure=True), "Code Secure Academy")
        self.assertContains(self.client.get("/", secure=True), "EducationalOrganization")
        self.assertContains(self.client.get("/faq/", secure=True), "FAQPage")

    def test_byline_has_both_names(self):
        r = self.client.get("/blog/our-free-frontend-cohort/", secure=True)
        self.assertContains(r, "Ugochukwu Victory Emmanuel")
        self.assertContains(r, "Ibeawuchi C.N.")

    def test_bug_hunt_post(self):
        r = self.client.get("/blog/bug-hunt-find-the-security-bug/", secure=True)
        self.assertContains(r, 'href="/play/bug-hunt/"')
        self.assertContains(r, "Graphic Design")

    def test_covers(self):
        live = self.client.get("/blog/", secure=True)
        self.assertNotContains(live, "blog-card-placeholder")
        self.assertContains(live, "img/blog/")
        r = self.client.get("/blog/bug-hunt-find-the-security-bug/", secure=True)
        self.assertContains(r, 'property="og:image" content="https://')

    def test_press_has_directory_listing(self):
        r = self.client.get("/press/", secure=True)
        self.assertContains(r, "Africa Is Building")
        self.assertContains(r, "Directory listing")
        self.assertContains(r, "press-thumb")
        self.assertContains(r, "press-africa-is-building.png")

    def test_press_has_watchdog(self):
        r = self.client.get("/press/", secure=True)
        self.assertContains(r, "Watchdog Nigeria")
        self.assertContains(r, "Opens First Cohort For Young Learners")

    def test_x_space_post(self):
        r = self.client.get("/blog/x-space-whats-next-after-learning-a-tech-skill/", secure=True)
        self.assertContains(r, "IEEE FUTO")
        self.assertContains(r, "Ahiakwo John")
        self.assertContains(r, "Peter Awotundun")
