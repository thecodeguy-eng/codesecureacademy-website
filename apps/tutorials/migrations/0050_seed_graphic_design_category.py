"""Graphic Design learning path: 4 courses, 24 lessons.

Every lesson's example is a small HTML/CSS design that renders live in the
tutorial editor, so learners change a colour, size or spacing value and see
the design principle play out immediately. Subjects use editor_language
"css" purely to switch the live preview on.
"""

from django.db import migrations


def doc(css, body):
    return (
        "<!DOCTYPE html>\n<html>\n<head>\n<style>\n"
        "  body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #f4f5f8; }\n"
        + css.strip("\n")
        + "\n</style>\n</head>\n<body>\n\n"
        + body.strip("\n")
        + "\n\n</body>\n</html>"
    )


SUBJECTS = [
    {
        "slug": "design-principles",
        "name": "Design Principles",
        "description": "The handful of rules behind every good flyer, website and app screen: hierarchy, alignment, proximity, contrast and consistency.",
        "order": 1,
        "articles": [
            {
                "slug": "what-is-graphic-design",
                "title": "What Graphic Design Really Is",
                "summary": "Design is communication first and decoration second. Here is what that means in practice.",
                "body": """
<p>Graphic design is the craft of arranging text, images, colour and space so a message is
understood <strong>quickly</strong> and <strong>correctly</strong>. A good design answers three
questions in about three seconds: <em>what is this, why should I care, and what do I do next?</em></p>
<p>That is why designers start with the message, not the colours. Before you open any tool, write
down the one thing the viewer must remember. Everything on the page should help that one thing, and
anything that doesn't should be made smaller or removed.</p>
<h2>Try it</h2>
<p>The example below is an event card. Right now everything is the same size, so nothing stands out.
Change the <code>.title</code> font size to <code>34px</code> and make the button background
<code>#1f5fe0</code>. Notice how much faster you understand the card.</p>
""",
                "example_code": doc(
                    """
  .card { max-width: 340px; background: #fff; padding: 24px; border-radius: 14px; }
  .title { font-size: 16px; font-weight: 700; margin: 0 0 8px; }
  .meta { font-size: 16px; color: #333; margin: 0 0 16px; }
  .btn { display: inline-block; padding: 10px 16px; border-radius: 8px;
         background: #ddd; color: #111; text-decoration: none; font-size: 16px; }
""",
                    """
<div class="card">
  <p class="title">Free Design Workshop</p>
  <p class="meta">Saturday, 7:00 PM WAT · Online</p>
  <a class="btn" href="#">Save my seat</a>
</div>
""",
                ),
            },
            {
                "slug": "visual-hierarchy",
                "title": "Visual Hierarchy",
                "summary": "How size, weight and colour tell the eye what to read first, second and third.",
                "body": """
<p><strong>Hierarchy</strong> is the order in which people notice things. Eyes go to whatever is
biggest, boldest, brightest or most isolated first. A clear design has one obvious first thing, a
couple of second things, and everything else quietly in the background.</p>
<ul>
<li><strong>Size:</strong> the most important item is clearly larger, not just a little larger.</li>
<li><strong>Weight:</strong> bold text pulls attention; use it sparingly or it stops working.</li>
<li><strong>Colour:</strong> one strong accent colour draws the eye. Five strong colours fight each other.</li>
</ul>
<p>A useful test is to squint at your design. Whatever you can still read while squinting is what
people will notice first. If that isn't your main message, fix the hierarchy.</p>
<h2>Try it</h2>
<p>Make the price the first thing you notice: raise <code>.price</code> to <code>44px</code>, then
change <code>.fine</code> to a lighter grey like <code>#888</code>.</p>
""",
                "example_code": doc(
                    """
  .card { max-width: 320px; background: #fff; padding: 24px; border-radius: 14px; }
  .label { font-size: 13px; letter-spacing: 1px; text-transform: uppercase; color: #1f5fe0; margin: 0; }
  .name { font-size: 22px; font-weight: 700; margin: 6px 0; }
  .price { font-size: 22px; font-weight: 800; margin: 12px 0; }
  .fine { font-size: 14px; color: #333; margin: 0; }
""",
                    """
<div class="card">
  <p class="label">Founding cohort</p>
  <p class="name">Graphic Design Track</p>
  <p class="price">8 weeks</p>
  <p class="fine">Live classes, real client-style projects and feedback on every piece.</p>
</div>
""",
                ),
            },
            {
                "slug": "alignment",
                "title": "Alignment",
                "summary": "Why lining things up on a shared edge makes a design look professional instantly.",
                "body": """
<p>Nothing on a page should be placed randomly. Every element should line up with something else,
usually a shared left edge or a centre line. Alignment creates invisible lines that make a layout
feel calm and intentional.</p>
<p>The most common beginner mistake is <strong>mixing alignments</strong>: a centred heading, a
left-aligned paragraph and a right-aligned button in the same block. Pick one alignment per group
and stick to it. Left alignment is the easiest to read for longer text, because every line starts
in the same place.</p>
<h2>Try it</h2>
<p>The card below mixes three alignments. Set all three <code>text-align</code> values to
<code>left</code> and watch it tidy up.</p>
""",
                "example_code": doc(
                    """
  .card { max-width: 340px; background: #fff; padding: 24px; border-radius: 14px; }
  h2 { text-align: center; margin: 0 0 8px; }
  p { text-align: left; color: #444; line-height: 1.5; }
  .actions { text-align: right; }
  .btn { display: inline-block; padding: 10px 16px; border-radius: 8px; background: #1f5fe0; color: #fff; text-decoration: none; }
""",
                    """
<div class="card">
  <h2>Brand Identity Basics</h2>
  <p>Learn how logos, colours and type work together to make a brand recognisable.</p>
  <div class="actions"><a class="btn" href="#">Start lesson</a></div>
</div>
""",
                ),
            },
            {
                "slug": "proximity-and-white-space",
                "title": "Proximity & White Space",
                "summary": "Group related things close together and give everything room to breathe.",
                "body": """
<p><strong>Proximity</strong> means items that belong together sit close together, and items that
don't are pushed apart. Viewers read closeness as a relationship, so spacing alone can organise a
design without a single line or box.</p>
<p><strong>White space</strong> (or negative space) is the empty area around and between things. It
isn't wasted space. It is what makes the important parts stand out and stops a design from feeling
crowded. Premium brands use lots of it on purpose.</p>
<p>A simple rule: the space <em>inside</em> a group should be smaller than the space
<em>between</em> groups.</p>
<h2>Try it</h2>
<p>Everything below is evenly spaced, so you can't tell which phone number belongs to which office.
Change <code>.office</code>'s <code>margin-bottom</code> to <code>28px</code> and the
<code>p</code> margin to <code>2px 0</code>.</p>
""",
                "example_code": doc(
                    """
  .card { max-width: 300px; background: #fff; padding: 24px; border-radius: 14px; }
  .office { margin-bottom: 10px; }
  h3 { margin: 10px 0; font-size: 16px; }
  p { margin: 10px 0; color: #555; }
""",
                    """
<div class="card">
  <div class="office"><h3>Owerri office</h3><p>+234 800 000 0001</p><p>owerri@example.com</p></div>
  <div class="office"><h3>Lagos office</h3><p>+234 800 000 0002</p><p>lagos@example.com</p></div>
</div>
""",
                ),
            },
            {
                "slug": "contrast",
                "title": "Contrast",
                "summary": "Make important things clearly different from everything around them.",
                "body": """
<p><strong>Contrast</strong> is difference: big against small, dark against light, bold against
regular, colour against grey. If two things are only slightly different, the design looks like a
mistake. If they are very different, it looks intentional.</p>
<p>The classic place you see this is buttons. A page usually has one <strong>primary</strong>
action (solid, colourful) and maybe a <strong>secondary</strong> action (outlined or plain). If both
look equally loud, people hesitate because the design hasn't told them what to do.</p>
<h2>Try it</h2>
<p>Both buttons below shout equally. Make the secondary one quieter: give <code>.secondary</code> a
<code>background: transparent</code>, a <code>color: #1f5fe0</code> and a
<code>border: 2px solid #1f5fe0</code>.</p>
""",
                "example_code": doc(
                    """
  .row { display: flex; gap: 12px; }
  .btn { padding: 12px 18px; border-radius: 10px; font-weight: 600; font-size: 15px; border: 2px solid transparent; cursor: pointer; }
  .primary { background: #1f5fe0; color: #fff; }
  .secondary { background: #e5484d; color: #fff; }
""",
                    """
<h2>Ready to start?</h2>
<div class="row">
  <button class="btn primary">Enroll now</button>
  <button class="btn secondary">See the syllabus</button>
</div>
""",
                ),
            },
            {
                "slug": "repetition-and-consistency",
                "title": "Repetition & Consistency",
                "summary": "Reuse the same styles so a design feels like one system, not a collage.",
                "body": """
<p><strong>Repetition</strong> means reusing the same fonts, colours, corner radius, spacing and
icon style across a design. It is what makes a brand recognisable and a website feel trustworthy.
When every card has a slightly different style, people notice, even if they can't say why.</p>
<p>Professional teams write these choices down in a <strong>style guide</strong> or
<strong>design system</strong>: two or three font sizes, a small colour palette, one corner radius,
a spacing scale. Then every new screen is built from the same parts.</p>
<h2>Try it</h2>
<p>These three feature cards were clearly made by three different people. Make them consistent:
give all three the same <code>border-radius</code> and the same heading colour.</p>
""",
                "example_code": doc(
                    """
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .card { background: #fff; padding: 16px; }
  .a { border-radius: 2px; } .a h3 { color: #1f5fe0; }
  .b { border-radius: 24px; } .b h3 { color: #e5484d; }
  .c { border-radius: 10px; } .c h3 { color: #16a34a; }
  h3 { margin: 0 0 6px; font-size: 16px; } p { margin: 0; color: #555; font-size: 14px; }
""",
                    """
<div class="grid">
  <div class="card a"><h3>Live classes</h3><p>Learn with a tutor, not a playlist.</p></div>
  <div class="card b"><h3>Real projects</h3><p>Build a portfolio as you go.</p></div>
  <div class="card c"><h3>Feedback</h3><p>Get notes on every piece.</p></div>
</div>
""",
                ),
            },
        ],
    },
    {
        "slug": "colour-theory",
        "name": "Colour Theory",
        "description": "Hue, saturation and lightness, colour harmonies, building a palette and making sure text stays readable.",
        "order": 2,
        "articles": [
            {
                "slug": "hue-saturation-lightness",
                "title": "Hue, Saturation & Lightness",
                "summary": "The three dials behind every colour, and why HSL is the easiest way to think about them.",
                "body": """
<p>Every colour can be described with three values:</p>
<ul>
<li><strong>Hue</strong>: the colour family, as an angle on the colour wheel from 0 to 360
(0 is red, 120 is green, 240 is blue).</li>
<li><strong>Saturation</strong>: how intense the colour is, from 0% (grey) to 100% (vivid).</li>
<li><strong>Lightness</strong>: how light or dark it is, from 0% (black) to 100% (white).</li>
</ul>
<p>CSS lets you write colours exactly this way with <code>hsl(hue, saturation, lightness)</code>.
Designers love it because you can make a lighter or darker version of a brand colour just by
changing one number.</p>
<h2>Try it</h2>
<p>Change the first number in <code>--hue</code> to <code>150</code>, then <code>330</code>. All
five swatches change together because they share the same hue.</p>
""",
                "example_code": doc(
                    """
  :root { --hue: 220; }
  .row { display: flex; gap: 8px; }
  .sw { flex: 1; height: 90px; border-radius: 10px; }
  .s1 { background: hsl(var(--hue), 90%, 92%); }
  .s2 { background: hsl(var(--hue), 85%, 75%); }
  .s3 { background: hsl(var(--hue), 80%, 55%); }
  .s4 { background: hsl(var(--hue), 75%, 38%); }
  .s5 { background: hsl(var(--hue), 70%, 22%); }
""",
                    """
<h3>One hue, five lightness levels</h3>
<div class="row"><div class="sw s1"></div><div class="sw s2"></div><div class="sw s3"></div><div class="sw s4"></div><div class="sw s5"></div></div>
""",
                ),
            },
            {
                "slug": "colour-harmonies",
                "title": "Colour Harmonies",
                "summary": "Complementary, analogous and triadic colours, and when to use each.",
                "body": """
<p>Colour harmonies are combinations that look good together because of where they sit on the colour
wheel:</p>
<ul>
<li><strong>Analogous</strong>: neighbours on the wheel (about 30&deg; apart). Calm and natural.</li>
<li><strong>Complementary</strong>: opposites (180&deg; apart). High energy, great for one accent
against a main colour.</li>
<li><strong>Triadic</strong>: three colours evenly spaced (120&deg; apart). Playful, but needs one
colour to lead.</li>
</ul>
<p>These are starting points, not laws. In real projects one colour usually dominates and the others
support it.</p>
<h2>Try it</h2>
<p>The swatches are built from one base hue. Change <code>--base</code> and every harmony updates.
Try <code>15</code> for warm orange or <code>170</code> for teal.</p>
""",
                "example_code": doc(
                    """
  :root { --base: 220; }
  h4 { margin: 14px 0 6px; font-size: 14px; color: #555; }
  .row { display: flex; gap: 8px; }
  .sw { flex: 1; height: 56px; border-radius: 10px; }
""",
                    """
<h4>Analogous</h4>
<div class="row">
  <div class="sw" style="background:hsl(calc(var(--base) - 30),75%,55%)"></div>
  <div class="sw" style="background:hsl(var(--base),75%,55%)"></div>
  <div class="sw" style="background:hsl(calc(var(--base) + 30),75%,55%)"></div>
</div>
<h4>Complementary</h4>
<div class="row">
  <div class="sw" style="background:hsl(var(--base),75%,55%)"></div>
  <div class="sw" style="background:hsl(calc(var(--base) + 180),75%,55%)"></div>
</div>
<h4>Triadic</h4>
<div class="row">
  <div class="sw" style="background:hsl(var(--base),75%,55%)"></div>
  <div class="sw" style="background:hsl(calc(var(--base) + 120),75%,55%)"></div>
  <div class="sw" style="background:hsl(calc(var(--base) + 240),75%,55%)"></div>
</div>
""",
                ),
            },
            {
                "slug": "building-a-palette",
                "title": "Building a Palette: the 60-30-10 Rule",
                "summary": "A simple way to balance a main colour, a supporting colour and an accent.",
                "body": """
<p>A practical palette usually has three roles:</p>
<ul>
<li><strong>60% dominant</strong>: the background and large areas, usually a calm neutral.</li>
<li><strong>30% secondary</strong>: cards, sections and supporting shapes.</li>
<li><strong>10% accent</strong>: buttons, links and the few things you want people to click or notice.</li>
</ul>
<p>The accent only works because it is rare. If your accent colour covers half the screen, it is
no longer an accent and nothing stands out. Add a dark colour for text and you have a complete,
usable palette.</p>
<h2>Try it</h2>
<p>Swap the roles: set <code>--accent</code> to <code>#f97316</code> (orange). The design keeps its
balance because the accent is still only used in a few places.</p>
""",
                "example_code": doc(
                    """
  :root { --dominant: #f4f5f8; --secondary: #ffffff; --accent: #1f5fe0; --text: #0d1224; }
  body { background: var(--dominant); color: var(--text); }
  .card { max-width: 340px; background: var(--secondary); padding: 22px; border-radius: 14px; box-shadow: 0 6px 20px rgba(0,0,0,.06); }
  .tag { color: var(--accent); font-weight: 700; font-size: 12px; letter-spacing: 1px; }
  .btn { display: inline-block; margin-top: 12px; padding: 10px 16px; border-radius: 8px; background: var(--accent); color: #fff; text-decoration: none; }
""",
                    """
<div class="card">
  <div class="tag">NEW COURSE</div>
  <h2 style="margin:6px 0">Colour for Beginners</h2>
  <p style="margin:0;color:#555">Pick colours with confidence using one simple rule.</p>
  <a class="btn" href="#">Start learning</a>
</div>
""",
                ),
            },
            {
                "slug": "contrast-and-accessibility",
                "title": "Contrast & Accessibility",
                "summary": "Make sure text is readable for everyone, including people with low vision.",
                "body": """
<p>Pretty colours are useless if people can't read the text. The Web Content Accessibility Guidelines
(WCAG) measure <strong>contrast ratio</strong> between text and its background, from 1:1 (invisible)
to 21:1 (black on white).</p>
<ul>
<li>Normal body text needs at least <strong>4.5:1</strong>.</li>
<li>Large text (about 24px, or about 19px bold) needs at least <strong>3:1</strong>.</li>
</ul>
<p>Light grey text on white, and white text on bright yellow or light blue, are the most common
failures. Free contrast checkers (and the colour picker in most design tools) will tell you the
ratio instantly, so check before you hand anything over.</p>
<h2>Try it</h2>
<p>The first box fails badly. Change its text colour to <code>#4b5468</code> and it passes while
still looking soft.</p>
""",
                "example_code": doc(
                    """
  .box { max-width: 360px; padding: 16px; border-radius: 12px; background: #fff; margin-bottom: 12px; }
  .bad { color: #c4c8d2; }
  .good { color: #1d2433; }
""",
                    """
<div class="box bad">This light grey text is hard to read for many people, especially on a phone outside.</div>
<div class="box good">This dark text passes comfortably and is easy to read anywhere.</div>
""",
                ),
            },
            {
                "slug": "colour-meaning",
                "title": "Colour Meaning & Context",
                "summary": "Colours carry associations, but they depend on culture, industry and audience.",
                "body": """
<p>People bring feelings to colours. Blue is often read as trustworthy and calm, which is why so many
banks and tech companies use it. Green suggests growth, money or health. Red signals urgency or
danger. Black and gold feel premium.</p>
<p>But meaning is <strong>contextual</strong>. Green and white instantly say "Nigeria" to a Nigerian
audience. Red means "error" on a form but "celebration" in many festive designs. White is used for
weddings in some cultures and mourning in others. Always design for the specific audience in front
of you.</p>
<p>Finally, never use colour as the <em>only</em> signal. About 1 in 12 men has some form of colour
blindness, so pair colour with text or icons, for example "Error: password too short" in red.</p>
<h2>Try it</h2>
<p>Change <code>--brand</code> to <code>#0f7a3d</code> (green) and read the card again. Same words,
different feeling.</p>
""",
                "example_code": doc(
                    """
  :root { --brand: #1f5fe0; }
  .card { max-width: 340px; border-radius: 16px; overflow: hidden; background: #fff; }
  .top { background: var(--brand); color: #fff; padding: 22px; font-size: 22px; font-weight: 800; }
  .body { padding: 18px 22px; color: #444; }
""",
                    """
<div class="card">
  <div class="top">Secure Savings</div>
  <div class="body">Grow your money with an account built for students.</div>
</div>
""",
                ),
            },
            {
                "slug": "designing-dark-mode",
                "title": "Designing for Dark Mode",
                "summary": "Why dark mode is not just inverted colours, and the three rules that make it work.",
                "body": """
<p>A good dark theme is designed, not inverted. Three rules cover most of it:</p>
<ul>
<li><strong>Avoid pure black</strong> (<code>#000</code>) backgrounds. A very dark navy or grey
is easier on the eyes and lets you show depth with slightly lighter surfaces.</li>
<li><strong>Avoid pure white text</strong> for long paragraphs. Slightly off-white reduces glare.</li>
<li><strong>Soften saturated colours.</strong> A bright brand blue that works on white can feel
harsh on dark backgrounds; a slightly lighter, less saturated version reads better.</li>
</ul>
<p>Contrast rules still apply in dark mode, so check your text colours here too.</p>
<h2>Try it</h2>
<p>Change <code>--bg</code> to <code>#000</code> and <code>--text</code> to <code>#fff</code> to
see the harsher version, then switch back.</p>
""",
                "example_code": doc(
                    """
  :root { --bg: #0d1224; --surface: #161d36; --text: #e6eaf5; --muted: #9aa4c4; --accent: #6ea8ff; }
  body { background: var(--bg); color: var(--text); }
  .card { max-width: 340px; background: var(--surface); padding: 22px; border-radius: 14px; }
  p { color: var(--muted); line-height: 1.6; }
  a { color: var(--accent); font-weight: 600; }
""",
                    """
<div class="card">
  <h2 style="margin-top:0">Night shift</h2>
  <p>Dark surfaces, soft text and a gentle accent colour make long reading sessions comfortable.</p>
  <a href="#">Read more</a>
</div>
""",
                ),
            },
        ],
    },
    {
        "slug": "typography",
        "name": "Typography",
        "description": "Choosing and pairing fonts, building a type scale, and setting text that is comfortable to read.",
        "order": 3,
        "articles": [
            {
                "slug": "typography-basics",
                "title": "Typefaces, Fonts & Font Families",
                "summary": "Serif, sans-serif, display and monospace, and what each one is good for.",
                "body": """
<p>A <strong>typeface</strong> is the design (like Inter or Georgia); a <strong>font</strong> is one
specific style of it (Inter Bold 24px). Most typefaces fall into a few families:</p>
<ul>
<li><strong>Serif</strong> (small strokes at the ends of letters): traditional, editorial, trusted.</li>
<li><strong>Sans-serif</strong> (no strokes): clean and modern, the default for screens and apps.</li>
<li><strong>Display</strong>: decorative fonts for big headlines and logos only, never paragraphs.</li>
<li><strong>Monospace</strong>: every letter the same width, used for code.</li>
</ul>
<p>Most professional designs use one or two typefaces, not five. Variety comes from size and weight,
not from more fonts.</p>
<h2>Try it</h2>
<p>Change the <code>.demo</code> font-family to <code>Georgia, serif</code> and notice how the same
words suddenly feel more formal.</p>
""",
                "example_code": doc(
                    """
  .demo { font-family: system-ui, sans-serif; background: #fff; padding: 20px; border-radius: 12px; max-width: 380px; }
  .serif { font-family: Georgia, serif; } .mono { font-family: ui-monospace, Consolas, monospace; }
  h2 { margin: 0 0 6px; }
""",
                    """
<div class="demo">
  <h2>Design that speaks clearly</h2>
  <p>Fonts carry personality before anyone reads a word.</p>
</div>
<p class="serif">Serif: classic and editorial.</p>
<p>Sans-serif: clean and modern.</p>
<p class="mono">Monospace: built for code.</p>
""",
                ),
            },
            {
                "slug": "font-pairing",
                "title": "Pairing Fonts",
                "summary": "How to combine two typefaces so they contrast without clashing.",
                "body": """
<p>The safest pairing is a <strong>serif heading with a sans-serif body</strong> (or the reverse).
The two styles are different enough to create contrast, but both stay readable.</p>
<p>Good pairings usually have:</p>
<ul>
<li><strong>Clear contrast</strong>: two very similar sans-serifs look like a mistake.</li>
<li><strong>A shared mood</strong>: a playful display font with a serious body font feels confused.</li>
<li><strong>Clear roles</strong>: one font for headings, one for body text, and you stick to them.</li>
</ul>
<p>When in doubt, use one good typeface in two weights (for example bold headings and regular body
text). That always works.</p>
<h2>Try it</h2>
<p>Change <code>h1</code>'s font-family to <code>system-ui, sans-serif</code> to see a one-family
version, then try <code>"Trebuchet MS", sans-serif</code>.</p>
""",
                "example_code": doc(
                    """
  article { max-width: 420px; background: #fff; padding: 24px; border-radius: 14px; }
  h1 { font-family: Georgia, serif; font-size: 32px; margin: 0 0 10px; }
  p { font-family: system-ui, sans-serif; color: #444; line-height: 1.6; margin: 0; }
""",
                    """
<article>
  <h1>The Quiet Power of White Space</h1>
  <p>Good layouts leave room. Space separates ideas, guides the eye and makes everything feel more considered.</p>
</article>
""",
                ),
            },
            {
                "slug": "type-scale",
                "title": "Building a Type Scale",
                "summary": "Pick font sizes from a scale instead of guessing, so your hierarchy stays consistent.",
                "body": """
<p>Random font sizes (15px here, 17px there, 23px somewhere else) make a design feel messy. Instead,
designers use a <strong>type scale</strong>: a small set of sizes where each step is the previous one
multiplied by the same ratio.</p>
<p>With a base of 16px and a ratio of 1.25 you get roughly <strong>16, 20, 25, 31, 39</strong>.
That gives you body text, a small heading, a medium heading, a large heading and a display size.
Five sizes are enough for almost any project.</p>
<h2>Try it</h2>
<p>The sizes below are calculated from <code>--ratio</code>. Change it to <code>1.5</code> for a
dramatic, poster-like scale, or <code>1.125</code> for a subtle one.</p>
""",
                "example_code": doc(
                    """
  :root { --base: 16px; --ratio: 1.25; }
  .s0 { font-size: var(--base); }
  .s1 { font-size: calc(var(--base) * var(--ratio)); }
  .s2 { font-size: calc(var(--base) * var(--ratio) * var(--ratio)); }
  .s3 { font-size: calc(var(--base) * var(--ratio) * var(--ratio) * var(--ratio)); }
  .s4 { font-size: calc(var(--base) * var(--ratio) * var(--ratio) * var(--ratio) * var(--ratio)); }
  p { margin: 6px 0; font-weight: 700; } .s0 { font-weight: 400; }
""",
                    """
<p class="s4">Display</p>
<p class="s3">Heading 1</p>
<p class="s2">Heading 2</p>
<p class="s1">Heading 3</p>
<p class="s0">Body text sits at the base size and everything else grows from it.</p>
""",
                ),
            },
            {
                "slug": "line-height-and-length",
                "title": "Line Height & Line Length",
                "summary": "The two settings that make paragraphs comfortable or exhausting to read.",
                "body": """
<p>Two settings decide whether a paragraph is pleasant to read:</p>
<ul>
<li><strong>Line height</strong> (leading): the space between lines. For body text, about
<strong>1.5</strong> times the font size works well. Big headlines can be tighter, around 1.1 to 1.2.</li>
<li><strong>Line length</strong>: the number of characters per line. Aim for roughly
<strong>45 to 75 characters</strong>. Longer lines make it hard to find the start of the next line;
shorter ones chop sentences up.</li>
</ul>
<p>In CSS, <code>max-width: 65ch</code> is a quick way to limit line length, because <code>ch</code>
is the width of one character.</p>
<h2>Try it</h2>
<p>Fix the cramped paragraph: set its <code>line-height</code> to <code>1.6</code> and its
<code>max-width</code> to <code>60ch</code>.</p>
""",
                "example_code": doc(
                    """
  p { background: #fff; padding: 16px; border-radius: 10px; color: #333; font-size: 16px; }
  .cramped { line-height: 1.05; max-width: none; }
""",
                    """
<p class="cramped">Reading long text is tiring when the lines are packed tightly together and stretch all the way across a wide screen. Your eyes lose their place when jumping back to the start of the next line, and the text starts to feel like a solid grey block rather than something inviting to read. Small spacing changes fix this completely.</p>
""",
                ),
            },
            {
                "slug": "letter-spacing-and-case",
                "title": "Letter Spacing & Uppercase",
                "summary": "When to add tracking, why all-caps needs it, and why paragraphs should never be all caps.",
                "body": """
<p><strong>Letter spacing</strong> (tracking) is the space between all letters in a word. Body text
should usually be left at the default. Two cases where adjusting it helps:</p>
<ul>
<li><strong>Uppercase labels</strong> look cramped by default. Add a little spacing, around
<code>0.08em</code> to <code>0.12em</code>, and they become far more readable.</li>
<li><strong>Very large headlines</strong> often look better with slightly <em>tighter</em> spacing,
around <code>-0.02em</code>.</li>
</ul>
<p>Use uppercase for short labels only. Whole paragraphs in capitals are slower to read because
every word becomes the same rectangular shape, and readers often perceive it as shouting.</p>
<h2>Try it</h2>
<p>Set <code>.label</code>'s <code>letter-spacing</code> to <code>0.12em</code>, then tighten the
<code>h1</code> with <code>letter-spacing: -0.03em</code>.</p>
""",
                "example_code": doc(
                    """
  .label { text-transform: uppercase; font-size: 12px; font-weight: 700; color: #1f5fe0; letter-spacing: 0; }
  h1 { font-size: 46px; margin: 6px 0; letter-spacing: 0; line-height: 1.05; }
""",
                    """
<div class="label">Free masterclass</div>
<h1>Design posters that people stop for</h1>
""",
                ),
            },
            {
                "slug": "text-on-images",
                "title": "Readable Text on Images",
                "summary": "Overlays, gradients and placement that keep text legible on busy backgrounds.",
                "body": """
<p>Text placed directly on a photo is one of the most common reasons flyers are hard to read. The
background has light and dark areas, so some letters disappear. Fixes, from simplest to most stylish:</p>
<ul>
<li><strong>Dark overlay</strong>: put a semi-transparent dark layer over the whole image.</li>
<li><strong>Gradient overlay</strong>: darken only the part of the image behind the text.</li>
<li><strong>Text box</strong>: place the text on a solid or blurred panel.</li>
<li><strong>Placement</strong>: put text over the calm, empty part of the photo, like sky or a wall.</li>
</ul>
<h2>Try it</h2>
<p>The "photo" below is a busy pattern. Change the overlay's first colour from
<code>rgba(0,0,0,0)</code> to <code>rgba(0,0,0,0.75)</code> and the headline becomes readable.</p>
""",
                "example_code": doc(
                    """
  .poster { position: relative; max-width: 380px; height: 240px; border-radius: 14px; overflow: hidden;
            background: repeating-linear-gradient(45deg, #f6c453 0 22px, #f08a5d 22px 44px, #ffffff 44px 66px); }
  .overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0), rgba(0,0,0,0)); }
  .text { position: absolute; left: 20px; right: 20px; bottom: 18px; color: #fff; }
  h2 { margin: 0; font-size: 28px; } p { margin: 4px 0 0; }
""",
                    """
<div class="poster">
  <div class="overlay"></div>
  <div class="text"><h2>Lagos Design Week</h2><p>Talks · Workshops · Portfolio reviews</p></div>
</div>
""",
                ),
            },
        ],
    },
    {
        "slug": "layout-composition",
        "name": "Layout & Composition",
        "description": "Grids, balance, focal points and real-world formats like social media posts, from first sketch to final design.",
        "order": 4,
        "articles": [
            {
                "slug": "grids",
                "title": "Grids",
                "summary": "The invisible structure behind magazines, websites and posters.",
                "body": """
<p>A <strong>grid</strong> divides a page into columns (and sometimes rows) with consistent gaps,
called <em>gutters</em>. Elements then sit on those columns instead of being placed by eye. The result
is a layout that feels organised even when the content varies.</p>
<p>Websites commonly use a <strong>12-column grid</strong>, because 12 divides neatly into halves,
thirds and quarters. A card can span 4 columns (one third), a sidebar 3, a main area 9. Posters and
social posts often use simpler 2 or 3 column grids.</p>
<h2>Try it</h2>
<p>Change <code>grid-template-columns</code> to <code>repeat(2, 1fr)</code>, then to
<code>2fr 1fr</code>. Same content, three different layouts, all still tidy.</p>
""",
                "example_code": doc(
                    """
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .cell { background: #fff; border-radius: 12px; padding: 16px; min-height: 70px; }
  .wide { grid-column: span 2; background: #1f5fe0; color: #fff; }
""",
                    """
<div class="grid">
  <div class="cell wide">Featured project</div>
  <div class="cell">Poster</div>
  <div class="cell">Logo</div>
  <div class="cell">Flyer</div>
  <div class="cell">Social post</div>
</div>
""",
                ),
            },
            {
                "slug": "rule-of-thirds",
                "title": "The Rule of Thirds",
                "summary": "Placing the key subject off-centre to create more interesting compositions.",
                "body": """
<p>Imagine the canvas divided into a 3 by 3 grid. The <strong>rule of thirds</strong> says the most
interesting places to put your main subject are along those lines, especially where they cross. A
subject placed off-centre often feels more dynamic than one sitting dead in the middle.</p>
<p>It isn't a strict rule. Centred, symmetrical layouts are great for formal or bold designs. But when
a layout feels static or boring, moving the focal point onto a third is often the fix. Most phone
cameras can show this grid in their settings.</p>
<h2>Try it</h2>
<p>The circle is the "subject". Move it to a power point by changing <code>left</code> and
<code>top</code> to <code>33.3%</code>, or try <code>66.6%</code>.</p>
""",
                "example_code": doc(
                    """
  .canvas { position: relative; width: 360px; height: 240px; border-radius: 12px; overflow: hidden;
            background: linear-gradient(#bfe0ff, #e8f3ff); }
  .canvas::before { content: ""; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(90deg, transparent 33.1%, rgba(0,0,0,.18) 33.3%, transparent 33.5%, transparent 66.4%, rgba(0,0,0,.18) 66.6%, transparent 66.8%),
                linear-gradient(transparent 33.1%, rgba(0,0,0,.18) 33.3%, transparent 33.5%, transparent 66.4%, rgba(0,0,0,.18) 66.6%, transparent 66.8%); }
  .subject { position: absolute; left: 50%; top: 50%; width: 56px; height: 56px; margin: -28px 0 0 -28px; border-radius: 50%; background: #f97316; }
""",
                    """
<div class="canvas"><div class="subject"></div></div>
""",
                ),
            },
            {
                "slug": "balance",
                "title": "Balance: Symmetry & Asymmetry",
                "summary": "Distributing visual weight so a layout feels stable, formal or dynamic.",
                "body": """
<p>Every element has <strong>visual weight</strong>: big, dark, colourful or detailed things feel
heavier. Balance is how that weight is spread across the design.</p>
<ul>
<li><strong>Symmetrical balance</strong> mirrors both sides. It feels formal, calm and trustworthy:
think certificates and wedding invitations.</li>
<li><strong>Asymmetrical balance</strong> uses different elements that still feel even, like a large
light shape balanced by a small dark one. It feels modern and energetic.</li>
</ul>
<p>If a design feels like it is "tipping" to one side, look for a heavy element with nothing to
counter it.</p>
<h2>Try it</h2>
<p>The layout is lopsided. Add balance by setting <code>.small</code>'s background to
<code>#0d1224</code>: a small dark shape can balance a big light one.</p>
""",
                "example_code": doc(
                    """
  .frame { display: flex; align-items: flex-end; gap: 16px; width: 360px; height: 220px; padding: 16px; box-sizing: border-box; background: #fff; border-radius: 12px; }
  .big { width: 190px; height: 180px; border-radius: 12px; background: #c3d9ff; }
  .small { width: 70px; height: 70px; border-radius: 12px; background: #eef1f6; margin-left: auto; }
""",
                    """
<div class="frame"><div class="big"></div><div class="small"></div></div>
""",
                ),
            },
            {
                "slug": "focal-point",
                "title": "Creating a Focal Point",
                "summary": "Give every design one clear place for the eye to land first.",
                "body": """
<p>A <strong>focal point</strong> is the spot that grabs attention before anything else. Without
one, the eye wanders and the viewer leaves. With too many, they compete and the design feels noisy.</p>
<p>You create a focal point by making one element different from everything around it: bigger,
brighter, isolated by space, or in an accent colour. Everything else should step back so it can
stand out. On a flyer the focal point is usually the main headline or image; on a website it is
often the main call-to-action button.</p>
<h2>Try it</h2>
<p>Nine identical tiles, no focal point. Give one tile the class <code>hot</code> and see where your
eye goes.</p>
""",
                "example_code": doc(
                    """
  .grid { display: grid; grid-template-columns: repeat(3, 70px); gap: 10px; }
  .t { height: 70px; border-radius: 12px; background: #d6deef; }
  .hot { background: #f97316; transform: scale(1.12); box-shadow: 0 10px 24px rgba(249,115,22,.4); }
""",
                    """
<div class="grid">
  <div class="t"></div><div class="t"></div><div class="t"></div>
  <div class="t"></div><div class="t"></div><div class="t"></div>
  <div class="t"></div><div class="t"></div><div class="t"></div>
</div>
""",
                ),
            },
            {
                "slug": "designing-for-social-media",
                "title": "Designing for Social Media",
                "summary": "Common post sizes, safe zones and designing for a fast-scrolling phone screen.",
                "body": """
<p>Social designs are viewed small, on a phone, for about a second. Common Instagram sizes are:</p>
<ul>
<li><strong>Square post</strong>: 1080 &times; 1080 px (1:1).</li>
<li><strong>Portrait post</strong>: 1080 &times; 1350 px (4:5), which takes more space in the feed.</li>
<li><strong>Story / Reel</strong>: 1080 &times; 1920 px (9:16).</li>
</ul>
<p>Platforms change their sizes from time to time, so check the current guidance before a big
campaign. For stories, keep important text away from the top and bottom edges, where the app's own
buttons and captions cover the design.</p>
<p>Design for the thumbnail: one big message, very few words, strong contrast, and your brand colour
or logo so people recognise you even while scrolling.</p>
<h2>Try it</h2>
<p>This is a 1:1 post preview. Shorten the headline to three words and raise its size to
<code>40px</code>. Fewer words read faster in the feed.</p>
""",
                "example_code": doc(
                    """
  .post { width: 300px; aspect-ratio: 1 / 1; border-radius: 12px; padding: 22px; box-sizing: border-box;
          display: flex; flex-direction: column; justify-content: space-between;
          background: linear-gradient(140deg, #1f5fe0, #0d1224); color: #fff; }
  h2 { font-size: 22px; line-height: 1.15; margin: 0; }
  .brand { font-size: 12px; font-weight: 700; letter-spacing: .1em; opacity: .8; }
""",
                    """
<div class="post">
  <div class="brand">CODE SECURE ACADEMY</div>
  <h2>Join our free online graphic design workshop this Saturday evening and learn the basics</h2>
  <div class="brand">codesecureacademy.com</div>
</div>
""",
                ),
            },
            {
                "slug": "from-brief-to-final-design",
                "title": "From Brief to Final Design",
                "summary": "The professional process: brief, research, sketches, digital drafts and feedback.",
                "body": """
<p>Professional designers rarely start in a design tool. A typical process looks like this:</p>
<ol>
<li><strong>Brief</strong>: who is this for, what is the one message, where will it appear, and
what is the deadline? Ask questions until you can answer all four.</li>
<li><strong>Research</strong>: collect references (a mood board) for style, colour and layout ideas.</li>
<li><strong>Sketch</strong>: quick, rough thumbnails on paper. Ten bad sketches in ten minutes beat
one polished idea, because you explore more options.</li>
<li><strong>Digital draft</strong>: build the strongest one or two sketches in your design tool.</li>
<li><strong>Feedback and revise</strong>: show it, listen to what is unclear, and adjust.</li>
<li><strong>Export and deliver</strong>: the right sizes and formats for each place it will be used.</li>
</ol>
<p>Following a process makes your work faster, easier to explain to clients, and much easier to
defend when someone asks "why did you do it this way?"</p>
""",
                "example_code": "",
            },
        ],
    },
]

PATH_ICON_CATEGORY = {
    "slug": "graphic-design",
    "name": "Graphic Design",
    "description": "Colour, type, layout and the principles behind designs people actually stop for. Every lesson has a live design you can edit.",
}


def seed(apps, schema_editor):
    Category = apps.get_model("tutorials", "Category")
    Subject = apps.get_model("tutorials", "Subject")
    Article = apps.get_model("tutorials", "Article")

    # Put Graphic Design right after the three core tracks.
    for slug, order in (("app-development", 5), ("game-development", 6)):
        Category.objects.filter(slug=slug).update(order=order)

    category, _ = Category.objects.update_or_create(
        slug=PATH_ICON_CATEGORY["slug"],
        defaults={
            "name": PATH_ICON_CATEGORY["name"],
            "description": PATH_ICON_CATEGORY["description"],
            "order": 4,
            "is_active": True,
        },
    )

    for s in SUBJECTS:
        subject, _ = Subject.objects.update_or_create(
            slug=s["slug"],
            defaults={
                "category": category,
                "name": s["name"],
                "description": s["description"],
                "editor_language": "css",
                "order": s["order"],
                "is_active": True,
            },
        )
        for order, a in enumerate(s["articles"], start=1):
            Article.objects.update_or_create(
                subject=subject,
                slug=a["slug"],
                defaults={
                    "title": a["title"],
                    "order": order,
                    "summary": a["summary"],
                    "body": a["body"].strip(),
                    "example_code": a.get("example_code", ""),
                    "expected_output": "",
                },
            )


def unseed(apps, schema_editor):
    Category = apps.get_model("tutorials", "Category")
    Subject = apps.get_model("tutorials", "Subject")
    Subject.objects.filter(slug__in=[s["slug"] for s in SUBJECTS]).delete()
    Category.objects.filter(slug=PATH_ICON_CATEGORY["slug"]).delete()
    for slug, order in (("app-development", 4), ("game-development", 5)):
        Category.objects.filter(slug=slug).update(order=order)


class Migration(migrations.Migration):
    dependencies = [
        ("tutorials", "0049_seed_network_security_subject"),
    ]

    operations = [
        migrations.RunPython(seed, unseed),
    ]
