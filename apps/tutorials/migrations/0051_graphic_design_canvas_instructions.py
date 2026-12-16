"""Graphic Design lessons now use the drag-and-drop design canvas instead of
a code editor, so every "Try it" step is rewritten as visual instructions.
The text-on-images example also gets a solid overlay layer whose opacity can
be changed from the canvas style panel."""

from django.db import migrations

TRY_IT = {
    "what-is-graphic-design": "Click the title <strong>Free Design Workshop</strong> and drag the <strong>Size</strong> slider to about 34. Then click the button, set its <strong>Fill</strong> to a strong blue and its <strong>Text</strong> colour to white. Notice how much faster you understand the card.",
    "visual-hierarchy": "Click <strong>8 weeks</strong> and raise its <strong>Size</strong> to about 44. Then click the small paragraph and make its Text colour a lighter grey. Squint at the canvas: the duration should now be the first thing you see.",
    "alignment": "Click the heading and press the <strong>left align</strong> button. Then pick <strong>Actions</strong> in Layers and left-align it too. Everything now shares one clean edge.",
    "proximity-and-white-space": "In <strong>Layers</strong>, pick the second <strong>Office</strong> and drag it down on the canvas to open a clear gap above it (or raise <strong>Space below</strong> on the first office). Now each phone number obviously belongs to its office.",
    "contrast": "Click <strong>See the syllabus</strong>. Tick Fill <strong>None</strong>, set its Text colour to blue and its <strong>Border</strong> to 2. It becomes a quiet secondary button and <strong>Enroll now</strong> clearly leads.",
    "repetition-and-consistency": "Click each card and give all three the same <strong>Radius</strong> (try 12). Then click each heading and give them all the same Text colour. Same content, but now it feels like one product.",
    "hue-saturation-lightness": "In <strong>Design controls</strong>, drag the <strong>Hue</strong> slider. All five swatches change together because they share one hue and only the lightness differs.",
    "colour-harmonies": "Drag the <strong>Base</strong> slider in <strong>Design controls</strong>. Every harmony is worked out from that one hue, so the relationships stay correct whatever colour you start from. Try a warm orange around 15 or teal around 170.",
    "building-a-palette": "In <strong>Design controls</strong>, change <strong>Accent</strong> to orange. The design keeps its balance because the accent only appears in a few places. Then try making <strong>Dominant</strong> a strong colour and see how quickly the design gets loud.",
    "contrast-and-accessibility": "Click the first box. The badge in the style panel shows its contrast ratio and whether it passes. Darken its <strong>Text</strong> colour until the badge turns green and says <strong>AA pass</strong>, while keeping it soft.",
    "colour-meaning": "In <strong>Design controls</strong>, change <strong>Brand</strong> to a green like #0f7a3d, then a red, then black. Same words, very different feeling.",
    "designing-dark-mode": "In <strong>Design controls</strong>, set <strong>Bg</strong> to pure black and <strong>Text</strong> to pure white to see the harsher version, then bring them back to the softer navy and off-white.",
    "typography-basics": "Click the top card and change its <strong>Font</strong> to Serif. The same words suddenly feel more formal. Try Display and Mono too, and notice how each changes the personality.",
    "font-pairing": "Click the headline and switch its <strong>Font</strong> between Serif, Sans and Rounded, leaving the paragraph alone. Which pairing feels right for a design blog?",
    "type-scale": "Drag the <strong>Ratio</strong> slider in <strong>Design controls</strong>. At 1.5 the scale becomes dramatic and poster-like; at 1.1 it becomes subtle. All five sizes stay in proportion.",
    "line-height-and-length": "Click the paragraph. Raise <strong>Line height</strong> to about 1.6, then bring <strong>Width</strong> down until each line holds roughly 60 to 70 characters. Read it again: much easier.",
    "letter-spacing-and-case": "Click the small uppercase label and raise its <strong>Spacing</strong> to about 0.12. Then click the headline and pull its Spacing slightly below zero.",
    "text-on-images": "Click an empty part of the poster to select the <strong>Overlay</strong> layer, then raise its <strong>Opacity</strong> to about 60%. The headline becomes readable without hiding the image.",
    "grids": "Pick <strong>Grid</strong> in Layers and change <strong>Columns</strong> from 3 to 2, then to 4. Same content, different layouts, all still tidy.",
    "rule-of-thirds": "Press <strong>Thirds</strong> in the toolbar to show the guides, then drag the orange circle onto one of the points where the lines cross. Compare it with the centred version.",
    "balance": "Click the small box and set its <strong>Fill</strong> to a dark navy. A small dark shape can balance a big light one. Then drag it around and find where the layout feels most stable.",
    "focal-point": "Click any tile, set its <strong>Fill</strong> to orange and raise its <strong>Scale</strong> to about 115%. Your eye lands there instantly. Now make a second tile orange and notice the focus split in two.",
    "designing-for-social-media": "Double-click the headline to edit it. Cut it to three or four words, then raise its <strong>Size</strong> to about 40. Fewer, bigger words read faster in a scrolling feed. Press <strong>Download PNG</strong> to save your post.",
}

CANVAS_NOTE = (
    "<p><em>Use the design canvas below: click anything to select it, drag to move it, "
    "double-click text to edit it, and use the style panel on the right.</em></p>"
)

TEXT_ON_IMAGES_OLD = ".overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0), rgba(0,0,0,0)); }"
TEXT_ON_IMAGES_NEW = ".overlay { position: absolute; inset: 0; background: #000000; opacity: 0; }"


def forwards(apps, schema_editor):
    Article = apps.get_model("tutorials", "Article")
    for a in Article.objects.filter(subject__category__slug="graphic-design"):
        text = TRY_IT.get(a.slug)
        if text and "<h2>Try it</h2>" in a.body:
            before = a.body.split("<h2>Try it</h2>")[0].rstrip()
            a.body = before + "\n<h2>Try it</h2>\n" + CANVAS_NOTE + "\n<p>" + text + "</p>"
        if a.slug == "text-on-images":
            a.example_code = a.example_code.replace(TEXT_ON_IMAGES_OLD, TEXT_ON_IMAGES_NEW)
        a.save(update_fields=["body", "example_code"])


class Migration(migrations.Migration):
    dependencies = [
        ("tutorials", "0050_seed_graphic_design_category"),
    ]

    operations = [
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
