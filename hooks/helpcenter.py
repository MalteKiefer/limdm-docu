"""Help center data for the theme overrides.

Builds the collections (top level nav sections) with icon, landing page and article
count, the article groups of every collection page and the breadcrumb of every page.
Section index pages get the collection template, the home page the home template.
Every page needs a one line `description` in its front matter: it feeds the cards,
the article lists and the lead under the title; a missing one is a warning, so
`mkdocs build --strict` fails.
"""
import logging

log = logging.getLogger("mkdocs.hooks.helpcenter")

# collection title -> Material bundled icon (inlined at build time, no fetch)
ICONS = {
    "Getting started": "material/rocket-launch",
    "Concepts": "material/lightbulb-on-outline",
    "Installation": "material/server-network",
    "Console guide": "material/monitor-dashboard",
    "Library reference": "material/book-open-variant",
    "Compliance": "material/shield-check-outline",
    "Patching": "material/update",
    "Security": "material/lock-outline",
    "Operations": "material/cog-outline",
    "API": "material/api",
    "Desktop and CLI": "material/laptop",
    "Development": "material/code-braces",
}

_collections = []  # list of dicts, nav order
_index_of = {}  # id(section) -> its index page
_collection_of = {}  # id(section) -> top level collection dict


def _pages(item):
    """All pages below a nav item, depth first."""
    if item.is_page:
        return [item]
    return [p for child in item.children or [] for p in _pages(child)]


def _index(section):
    return next((c for c in section.children or [] if c.is_page and c.file.name == "index"), None)


def on_nav(nav, config, files):
    _collections.clear()
    _index_of.clear()
    _collection_of.clear()
    for top in nav.items:
        if not top.is_section:
            continue
        icon = ICONS.get(top.title)
        if not icon:
            log.warning("helpcenter: no icon for collection '%s' in hooks/helpcenter.py", top.title)
            icon = "material/file-document-outline"
        index = _index(top)
        pages = _pages(top)
        coll = {
            "title": top.title,
            "icon": icon,
            "page": index or pages[0],
            "count": len([p for p in pages if p is not index]),
        }
        _collections.append(coll)
        stack = [top]
        while stack:
            s = stack.pop()
            _collection_of[id(s)] = coll
            if _index(s):
                _index_of[id(s)] = _index(s)
            stack += [c for c in s.children or [] if c.is_section]
    return nav


def on_page_markdown(markdown, page, config, files):
    if not page.meta.get("description"):
        log.warning("helpcenter: %s has no description in its front matter", page.file.src_uri)
    if page.is_homepage:
        page.meta.setdefault("template", "home.html")
    elif page.parent and _index_of.get(id(page.parent)) is page:
        page.meta.setdefault("template", "collection.html")
    return markdown


def on_page_content(html, page, config, files):
    # lead line under the title of articles (home and collection templates place their own)
    desc = page.meta.get("description")
    if desc and page.meta.get("template") not in ("home.html", "collection.html"):
        lead = f'<p class="hc-lead">{_escape(desc)}</p>'
        html = html.replace("</h1>", "</h1>" + lead, 1)
    return html


def _escape(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def _groups(section, own_index):
    """Article rows of a collection page: loose pages first, then one group per subsection."""
    groups = [{"title": None, "pages": []}]
    for child in section.children or []:
        if child.is_page:
            if child is not own_index:
                groups[0]["pages"].append(child)
        elif child.is_section:
            groups.append({"title": child.title, "page": _index_of.get(id(child)), "pages": _pages(child)})
    return [g for g in groups if g["pages"]]


def on_page_context(context, page, config, nav):
    crumbs = []
    for section in reversed(page.ancestors):
        target = _index_of.get(id(section))
        if target is page:
            continue
        crumbs.append({"title": section.title, "page": target})
    hc = {"collections": _collections, "crumbs": crumbs}
    if page.parent and _index_of.get(id(page.parent)) is page:
        hc["collection"] = _collection_of[id(page.parent)]
        hc["groups"] = _groups(page.parent, page)
        hc["count"] = sum(len(g["pages"]) for g in hc["groups"])
        hc["title"] = page.parent.title
    context["hc"] = hc
    return context


def on_template_context(context, template_name, config):
    # static templates such as 404.html have no page
    context.setdefault("hc", {"collections": _collections, "crumbs": []})
    return context
