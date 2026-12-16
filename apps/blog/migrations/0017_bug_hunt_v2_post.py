from django.db import migrations

BODY = """We built Bug Hunt for one reason: the best way to understand mistakes in code and design is to spot them yourself. It is a free game on our website. You look at a small piece of code, a config or a design, find the mistake before the clock runs out, and then see why it matters and how to fix it.

[Play Bug Hunt](/play/bug-hunt/) now, or read on to see how it works.

## Four tracks

Pick the track you want to practise, or play Mixed for a bit of everything:

- **Frontend:** HTML, CSS and JavaScript slips, like XSS, missing alt text, broken event handlers and layouts that break on phones.
- **Backend:** SQL injection, missing permission checks, trusting prices from the browser, leaking passwords into logs and slow database queries.
- **Cybersecurity:** phishing emails, fake login links, open firewall ports, suspicious log lines, scam messages and weak settings.
- **Graphic Design:** click the part of a design that breaks a rule, such as low contrast, misalignment, too many fonts, a stretched logo or upside-down hierarchy.

Each challenge comes in many variations, with different names, brands, domains, colours and positions, so there are tens of thousands of unique rounds and replays never feel the same.

## Three ways to play

- **Quick run:** 8 rounds. Beat your best score.
- **Survival:** endless rounds and 3 lives. See how far you can go.
- **Daily challenge:** the same 6 rounds for everyone, every day. Keep your streak alive and share your result.

You score more for answering quickly and for keeping a streak going. Stuck? Use the 50/50 hint for half points. Along the way you unlock badges and rank titles.

There is nothing to install and no sign-up needed. Your scores, streaks and badges are saved in your browser.

## Why we made it

Code Secure Academy teaches people to think about quality and security by default, in every track. Looking at work and asking "what could go wrong here?" is a habit that makes any developer or designer better.

> Looking at work and asking "what could go wrong here?" is a useful habit for any developer or designer.

## Ready to go further?

Bug Hunt is a taste of how we teach: small, practical and hands-on. If you enjoyed it, [explore our tracks](/tracks/) and join the next cohort, which starts on **February 1, 2027**.
"""


def update(apps, schema_editor):
    apps.get_model("blog", "Post").objects.filter(slug="bug-hunt-find-the-security-bug").update(
        title="Bug Hunt: spot the bug across four tracks",
        excerpt="Our free game now covers Frontend, Backend, Cybersecurity and Graphic Design, with tens of thousands of rounds, a daily challenge and badges.",
        body=BODY,
    )


class Migration(migrations.Migration):
    dependencies = [("blog", "0016_seed_x_space_post")]
    operations = [migrations.RunPython(update, migrations.RunPython.noop)]
