from django.db import models


class SiteSettings(models.Model):
    """Singleton-style model (always use pk=1) for editable homepage copy
    — stats bar, etc. — without needing a code deploy for every tweak."""

    students_trained = models.PositiveIntegerField(default=0)
    cohorts_run = models.PositiveIntegerField(default=0)
    hiring_partners = models.PositiveIntegerField(default=0)
    stats_as_of = models.DateField(
        null=True, blank=True,
        help_text="When the three stats above were last verified true. Shown next to them on the "
        "homepage so published numbers never read as live/evergreen when they're a point-in-time count.",
    )
    last_deadline_reminder_sent_at = models.DateTimeField(
        null=True, blank=True,
        help_text="When the enrollment-reminder campaign last sent an email. "
        "Set automatically — the campaign re-sends itself on its own schedule until the deadline passes.",
    )
    last_deadline_reminder_variant = models.SmallIntegerField(
        default=-1,
        help_text="Index of the last reminder variant sent, so the next automatic send rotates to a "
        "different one instead of repeating the same email every time.",
    )
    reminder_campaign_started_at = models.DateTimeField(
        null=True, blank=True,
        help_text="When the current bounded reminder push (runs for REMINDER_BURST_DAYS days) began. "
        "Set again (or pass force=True) to start a new bounded push.",
    )
    reminder_campaign_sends_done = models.PositiveIntegerField(
        default=0,
        help_text="Running total of emails sent by the current bounded push, across all days/batches.",
    )
    reminder_sent_today = models.PositiveSmallIntegerField(
        default=0,
        help_text="How many reminder-campaign emails have gone out today, counted against REMINDER_DAILY_CAP "
        "so the campaign never eats the whole Brevo daily quota and starves transactional email "
        "(signup confirmations, receipts, password resets).",
    )
    reminder_today_date = models.DateField(
        null=True, blank=True,
        help_text="The date reminder_sent_today's count applies to — reset to 0 automatically once the date rolls over.",
    )
    reminder_campaign_paused = models.BooleanField(
        default=False,
        help_text="Emergency stop: while checked, send_deadline_reminder_if_due does nothing at all "
        "(no queueing, no sending) so the full Brevo daily quota is free for transactional email "
        "(signup confirmations, receipts, password resets). Queue/progress is left untouched, so "
        "unchecking resumes exactly where the campaign left off.",
    )
    announcement_enabled = models.BooleanField(
        default=False, help_text="Show the popup announcement (below) to every visitor, site-wide.",
    )
    announcement_title = models.CharField(max_length=200, blank=True, help_text="e.g. \"Our first cohort is free\".")
    announcement_body = models.TextField(
        blank=True, help_text="Short message — what it is, what to expect. Shown under the title.",
    )
    announcement_version = models.PositiveIntegerField(
        default=1,
        help_text="Bump this number to show the announcement again to visitors who already dismissed it "
        "(e.g. after editing the text, or for a new announcement).",
    )

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        pass  # singleton — never actually delete this row

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return "Site settings"


class WaitlistSignup(models.Model):
    """General 'notify me' email capture — not tied to a Track or a site
    User account, unlike `cohorts.Waitlist` which requires both. This is
    what the homepage waitlist form writes to, and what a launch-announce
    broadcast email goes out to."""

    email = models.EmailField(unique=True)
    joined_at = models.DateTimeField(auto_now_add=True)
    notified_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-joined_at"]

    def __str__(self):
        return self.email


class ReminderQueueItem(models.Model):
    """One recipient still waiting for the current day's reminder-campaign
    email. Populated all at once when a new day's send becomes due, then
    drained a small chunk at a time on each external cron ping (see
    apps.core.services.send_deadline_reminder_if_due) — sending the full
    list synchronously inside one request reliably exceeds the platform's
    request timeout, so the batch is spread across several pings instead."""

    email = models.EmailField()
    variant_index = models.PositiveSmallIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email


class EmailOptOut(models.Model):
    """Anyone who's clicked "unsubscribe" on a marketing/reminder email —
    checked before every recurring send (the deadline reminder campaign),
    never applied to one-off transactional email (receipts, password
    resets, etc.), which don't carry an unsubscribe link at all."""

    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email


class BlastRecipient(models.Model):
    """Queue + send-log for one-off manual email blasts (see the send_blast
    management command) — separate from ReminderQueueItem's automatic
    deadline-reminder campaign. Recipients for a given blast_key are queued
    once, in a fixed order (registered users first, then waitlist-only
    emails), then drained a capped batch at a time across however many
    times the command is re-run, so a single run can never trip Brevo's
    daily send limit. Re-running the same command with the same blast_key
    just sends the next untouched batch — already-sent rows are skipped."""

    blast_key = models.SlugField(max_length=100)
    email = models.EmailField()
    position = models.PositiveIntegerField()
    sent_at = models.DateTimeField(null=True, blank=True)
    failed = models.BooleanField(default=False)
    audience = models.CharField(
        max_length=20, blank=True,
        help_text="Which audience choice this campaign was first queued with — recorded so a later "
        "resume with a *different* audience selected can be caught and flagged instead of silently "
        "continuing to drain the original list.",
    )

    class Meta:
        unique_together = ("blast_key", "email")
        ordering = ["position"]

    def __str__(self):
        return f"{self.blast_key}: {self.email}"


class FAQ(models.Model):
    question = models.CharField(max_length=255)
    answer = models.TextField()
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "FAQ"
        verbose_name_plural = "FAQs"

    def __str__(self):
        return self.question


class TeamMember(models.Model):
    """A person on the About page, with a public profile page at
    /about/team/<slug>/. Social links left blank are simply hidden."""

    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=120)
    role = models.CharField(max_length=150, help_text="e.g. Founder and Academy Director")
    short_title = models.CharField(max_length=40, blank=True, help_text="Small tag on the profile, e.g. Founder")
    photo = models.ImageField(upload_to="team/", blank=True, null=True, help_text="Upload a portrait (4:5 works best).")
    photo_static = models.CharField(max_length=200, blank=True, help_text="Fallback image path under static/, e.g. img/team/founder.jpg")
    intro = models.TextField(help_text="Two or three sentences shown on the About page card and at the top of the profile.")
    story = models.TextField(blank=True, help_text="Longer story, mostly about their work at CSA. Supports ## headings, - lists, **bold** and [links](url).")
    focus = models.CharField(max_length=200, blank=True, help_text="Comma-separated, e.g. Cybersecurity, Ethical hacking")
    highlights = models.TextField(blank=True, help_text="One per line: When | What they did at CSA")
    links = models.TextField(blank=True, help_text="Work to show, one per line: Label | https://...")
    linkedin_url = models.URLField(blank=True)
    x_url = models.URLField(blank=True, verbose_name="X URL")
    github_url = models.URLField(blank=True, verbose_name="GitHub URL")
    instagram_url = models.URLField(blank=True)
    facebook_url = models.URLField(blank=True)
    website_url = models.URLField(blank=True)
    email = models.EmailField(blank=True)
    blog_author_name = models.CharField(max_length=120, blank=True, help_text="Name used as author on blog posts, to list their posts.")
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self):
        return self.name

    def get_absolute_url(self):
        from django.urls import reverse

        return reverse("team_member", args=[self.slug])

    @property
    def photo_url(self):
        if self.photo:
            return self.photo.url
        if self.photo_static:
            from django.templatetags.static import static

            return static(self.photo_static)
        return ""

    @property
    def focus_list(self):
        return [f.strip() for f in self.focus.split(",") if f.strip()]

    @staticmethod
    def _pairs(text):
        out = []
        for line in text.splitlines():
            if "|" in line:
                a, b = line.split("|", 1)
                if a.strip() and b.strip():
                    out.append((a.strip(), b.strip()))
        return out

    @property
    def highlight_list(self):
        return self._pairs(self.highlights)

    @property
    def link_list(self):
        return self._pairs(self.links)

    @property
    def socials(self):
        items = [
            ("linkedin", "LinkedIn", self.linkedin_url),
            ("x", "X", self.x_url),
            ("github", "GitHub", self.github_url),
            ("instagram", "Instagram", self.instagram_url),
            ("facebook", "Facebook", self.facebook_url),
            ("website", "Website", self.website_url),
            ("email", "Email", f"mailto:{self.email}" if self.email else ""),
        ]
        return [{"key": k, "label": l, "url": u} for k, l, u in items if u]
