from django.db import migrations
from django.utils import timezone

BODY = """We built Bug Hunt for one reason: the best way to understand security mistakes is to spot them yourself. It is a short, free, interactive exercise on our website. You read a small piece of code, find the line with the security mistake, and then see why it matters and how to fix it.

[Play Bug Hunt](/play/bug-hunt/) now, or read on to see what it covers.

## How it works

- There are 8 short rounds. Each one shows a small code example with one security mistake.
- Click the line you think is the problem.
- Read the explanation straight away: what the mistake allows, and how to fix it.
- See your score at the end and play again if you want to improve it.

There is nothing to install and no sign-up needed.

## What you will spot

The rounds cover mistakes that appear in real projects:

1. **SQL injection:** building a database query by gluing strings together.
2. **Plain-text passwords:** saving a password exactly as the user typed it.
3. **Cross-site scripting (XSS):** putting another user's text into a page as raw HTML.
4. **Hardcoded secret keys:** leaving a live API key in code anyone can read.
5. **Missing authorization:** an admin action that never checks who is calling it.
6. **IDOR:** letting someone change a number in a URL to see another person's data.
7. **Weak password rules:** accepting a 4-character password.
8. **Trusting the browser:** believing a price sent from a hidden form field.

## Why we made it

Code Secure Academy teaches people to think about security by default, in every track, not only in Cybersecurity. Reading code and asking "what could go wrong here?" is a habit that makes any developer better, whether you build websites, APIs or apps.

> Reading code and asking "what could go wrong here?" is a useful habit for any developer.

## Who it is for

Anyone curious about how software gets broken and fixed. Beginners can learn the ideas from the explanations. If you already write code, see how many of the 8 you catch.

## Ready to go further?

Bug Hunt is a taste of how we teach: small, practical and hands-on. If you enjoyed it, [explore our tracks](/tracks/) and join the next cohort, which starts on **February 1, 2027**.
"""


def seed(apps, schema_editor):
    Post = apps.get_model("blog", "Post")
    Post.objects.get_or_create(
        slug="bug-hunt-find-the-security-bug",
        defaults=dict(
            title="Bug Hunt: can you spot the security bug?",
            category="product",
            excerpt="Our free interactive exercise shows you small pieces of code. Find the security mistake, then see why it matters and how to fix it.",
            body=BODY,
            author_name="Code Secure Academy Team",
            is_published=True,
            published_at=timezone.now(),
        ),
    )


def unseed(apps, schema_editor):
    apps.get_model("blog", "Post").objects.filter(slug="bug-hunt-find-the-security-bug").delete()


class Migration(migrations.Migration):
    dependencies = [("blog", "0008_co_author")]
    operations = [migrations.RunPython(seed, unseed)]
