"""A tiny, safe markup renderer for blog post bodies.

Authors write plain text in the admin with a few conventions, so there is no
dependency on a Markdown library and no way to inject raw HTML:

    ## Heading        -> <h2> (also feeds the "On this page" list)
    ### Subheading    -> <h3>
    - item            -> bullet list
    1. item           -> numbered list
    > quote           -> pull quote
    **bold**  *italic*  [link text](https://example.com)
    blank line        -> new paragraph
"""
import re

from django.utils.html import escape
from django.utils.safestring import mark_safe
from django.utils.text import slugify

_LINK = re.compile(r"\[([^\]]+)\]\(((?:https?://|/|mailto:)[^)\s]+)\)")
_BOLD = re.compile(r"\*\*(.+?)\*\*")
_ITALIC = re.compile(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)")
_OL = re.compile(r"^\d+\.\s+(.*)$")


def _inline(text):
    text = escape(text)
    text = _LINK.sub(
        lambda m: f'<a href="{m.group(2)}" rel="noopener"'
        + (' target="_blank"' if m.group(2).startswith("http") else "")
        + f">{m.group(1)}</a>",
        text,
    )
    text = _BOLD.sub(r"<strong>\1</strong>", text)
    return _ITALIC.sub(r"<em>\1</em>", text)


def render_body(body):
    """Return (html, toc) where toc is a list of (anchor_id, heading_text)."""
    html, toc, used = [], [], set()
    para, list_kind, items = [], None, []

    def flush_para():
        if para:
            html.append("<p>" + _inline(" ".join(para)) + "</p>")
            para.clear()

    def flush_list():
        nonlocal list_kind
        if items:
            tag = "ul" if list_kind == "ul" else "ol"
            html.append(f"<{tag}>" + "".join(f"<li>{_inline(i)}</li>" for i in items) + f"</{tag}>")
            items.clear()
        list_kind = None

    for raw in body.replace("\r\n", "\n").split("\n"):
        line = raw.strip()
        if not line:
            flush_para(); flush_list()
            continue
        if line.startswith("## ") or line.startswith("### "):
            flush_para(); flush_list()
            level = 2 if line.startswith("## ") else 3
            text = line[level + 1:].strip()
            if level == 2:
                base = slugify(text) or "section"
                anchor, n = base, 2
                while anchor in used:
                    anchor, n = f"{base}-{n}", n + 1
                used.add(anchor)
                toc.append((anchor, text))
                html.append(f'<h2 id="{anchor}">{_inline(text)}</h2>')
            else:
                html.append(f"<h3>{_inline(text)}</h3>")
        elif line.startswith("- ") or line.startswith("* "):
            flush_para()
            if list_kind != "ul":
                flush_list(); list_kind = "ul"
            items.append(line[2:].strip())
        elif _OL.match(line):
            flush_para()
            if list_kind != "ol":
                flush_list(); list_kind = "ol"
            items.append(_OL.match(line).group(1))
        elif line.startswith("> "):
            flush_para(); flush_list()
            html.append("<blockquote>" + _inline(line[2:].strip()) + "</blockquote>")
        else:
            flush_list()
            para.append(line)
    flush_para(); flush_list()
    return mark_safe("\n".join(html)), toc
