"""
Describes everything on the website that an admin can edit.

The admin panel builds its forms from this file, and the API checks every save
against it. To make something new editable, add a field here, add its first
value to ../data/content.json and use it in the website.
"""


# ── Field helpers ────────────────────────────────────────────
def field(kind, key, label, *, optional=False, hint=None, **extra):
    out = {"type": kind, "key": key, "label": label, "optional": optional}
    if hint:
        out["hint"] = hint
    out.update(extra)
    return out


def text(key, label, **k):
    return field("text", key, label, **{"max": 200, **k})


def area(key, label, **k):
    return field("textarea", key, label, **{"max": 3000, **k})


def nepali(key="nepali", label="Title in Nepali", **k):
    return field("nepali", key, label, **{"max": 200, "optional": True, **k})


def link(key, label, **k):
    """A page on this site (/about), a place on the page (#enquire) or a full address."""
    return field("link", key, label, **k)


def button(key, label, **k):
    return field("button", key, label, **k)


def strings(key, label, **k):
    return field("strings", key, label, **k)


def rows(key, label, fields, item="item", **k):
    return field("rows", key, label, fields=fields, item=item, **k)


def select(key, label, options, **k):
    return field("select", key, label, options=[{"value": v, "label": l} for v, l in options], **k)


def ref(key, label, collection, **k):
    return field("ref", key, label, collection=collection, **k)


def refs(key, label, collection, **k):
    return field("refs", key, label, collection=collection, **{"optional": True, **k})


def image(key="image", label="Picture", **k):
    return field("image", key, label, **{"optional": True, **k})


def date(key, label, **k):
    return field("date", key, label, **k)


def section(key, label, fields, hint=None):
    out = {"key": key, "label": label, "fields": fields}
    if hint:
        out["hint"] = hint
    return out


# ── Parts used in several places ─────────────────────────────
def title_text(item="item", key="items", label="Items", **k):
    return rows(key, label, [text("title", "Title"), area("text", "Text")], item=item, **k)


def questions(key="faqs", label="Common questions", **k):
    return rows(key, label, [text("question", "Question"), area("answer", "Answer", hint="To add a link, write [link text](address).")], item="question", **{"optional": True, **k})


def steps(key="steps", label="Steps, in order"):
    return title_text("step", key, label)


def header(*extra):
    return section("header", "Top of the page", [text("title", "Title"), nepali(), area("lead", "Introduction"), *extra])


SEO = section(
    "seo",
    "Google and social sharing",
    [text("title", "Page title in search results", optional=True), area("description", "Description in search results", optional=True, max=320)],
    hint="Leave these empty to use the page title and introduction.",
)


def cta(label="Band at the bottom"):
    return section("cta", label, [text("title", "Title"), area("text", "Text", optional=True), button("button", "Button")])


def enquiry(label="Enquiry form"):
    return section("enquiry", label, [text("title", "Title"), area("text", "Text", optional=True), ref("form", "Form", "forms")])


def titled(key, label, *extra):
    return section(key, label, [text("title", "Title"), *extra])


# ── Pages ────────────────────────────────────────────────────
def page(label, path, sections, lists=(), group="Pages", hint=None):
    out = {"label": label, "path": path, "sections": sections, "lists": list(lists), "group": group}
    if hint:
        out["hint"] = hint
    return out


PAGES = {
    "home": page("Home", "/", [
        section("hero", "Top of the page", [
            text("title", "Headline"),
            nepali(label="Line in Nepali"),
            area("lead", "Introduction"),
            button("primary", "Main button"),
            button("secondary", "Second button", optional=True),
            nepali("sign", "Sign on the school", max=14, hint="Up to 14 letters fit on the sign."),
            image("image", "Picture instead of the drawing", hint="Leave empty to keep the drawing of the school. A wide picture works best."),
        ]),
        section("pillars", "What we do", [
            rows("items", "Columns", [
                text("title", "Title"),
                area("text", "Text"),
                rows("links", "Links", [text("label", "Text"), link("to", "Goes to")], item="link", optional=True),
            ], item="column"),
        ]),
        titled("programs", "Education programs", area("text", "Text", optional=True)),
        titled(
            "language", "Nepali language example",
            area("text", "Text", hint="Leave an empty line between paragraphs."),
            button("button", "Button", optional=True),
            nepali("sentence", "Sentence in Nepali", optional=False),
            text("translation", "Translation"),
            text("partsTitle", "Line above the word parts", optional=True),
            rows("parts", "Word parts", [nepali("part", "Part in Nepali", optional=False), text("meaning", "Meaning")], item="part", optional=True),
        ),
        titled("articles", "Latest articles", text("link", "Link text")),
        titled("faqs", "Common questions", questions("items", "Questions")),
        cta(),
        SEO,
    ], lists=["education", "articles"]),
    "services": page("Services", "/services", [
        header(),
        titled("clients", "Who we work with", title_text("sector", optional=True)),
        cta(),
        section("detail", "Headings on each service page", [
            text("button", "Button at the top"),
            text("getsTitle", "Above the list of what you get"),
            text("toolsTitle", "Above the tools"),
            text("stepsTitle", "Above the steps"),
            text("formTitle", "Above the form"),
            area("formText", "Text beside the form", optional=True),
            text("relatedTitle", "Above related services"),
        ]),
        SEO,
    ], lists=["serviceGroups", "services"]),
    "education": page("Education", "/education", [
        header(button("primary", "Main button", optional=True), button("secondary", "Second button", optional=True)),
        titled("how", "How we teach", title_text(optional=True)),
        titled("programs", "List of programs", text("lengthLabel", "Label for length"), text("audienceLabel", "Label for audience")),
        enquiry(),
        section("detail", "Headings on each program page", [
            text("button", "Button at the top"),
            text("lengthLabel", "Label for length"),
            text("certificateLabel", "Label for the certificate"),
            text("curriculumTitle", "Above the curriculum"),
            text("audienceTitle", "Above who it is for"),
            text("careersTitle", "Above the roles"),
            text("formTitle", "Above the form"),
            area("formText", "Text beside the form", optional=True),
        ]),
        SEO,
    ], lists=["education"]),
    "research": page("Research", "/research", [
        header(button("primary", "Main button", optional=True), button("secondary", "Second button", optional=True)),
        titled("areas", "Research areas"),
        titled("labs", "Labs", text("leadLabel", "Words before the name of the lab lead")),
        titled("papers", "Papers", area("text", "Text", optional=True)),
        titled("study", "Study with us", rows("items", "Links", [text("title", "Title"), area("text", "Text"), link("to", "Goes to")], item="link", optional=True)),
        enquiry(),
        section("detail", "Headings on each research area page", [
            text("button", "Button at the top"),
            text("projectsTitle", "Above the projects"),
            text("papersTitle", "Above the papers"),
            text("formTitle", "Above the form"),
            area("formText", "Text beside the form", optional=True),
            text("otherTitle", "Above other research"),
        ]),
        SEO,
    ], lists=["researchAreas", "labs", "papers"]),
    "library": page("Research library", "/research-library", [
        header(),
        section("search", "Search", [text("label", "Label on the search box"), text("empty", "When nothing matches"), text("reset", "Link to show everything")]),
        titled("method", "How we work", steps("items")),
        SEO,
    ], lists=["papers"]),
    "programs": page("Programs", "/programs", [
        header(),
        titled("join", "Join us", area("text", "Text", optional=True)),
        titled("partner", "Partner with us", area("text", "Text", optional=True)),
        cta(),
        section("detail", "Headings on each program page", [text("stepsTitle", "Above the steps")]),
        SEO,
    ], lists=["programs"]),
    "partnerships": page("Partnerships", "/partnerships", [
        header(button("primary", "Main button", optional=True)),
        titled("partners", "Who we partner with", text("link", "Link text")),
        titled("benefits", "What partners get", strings("items", "Benefits")),
        enquiry(),
        SEO,
    ], lists=["partnerships"]),
    "events": page("Events", "/events", [
        header(button("primary", "Main button", optional=True)),
        titled("upcoming", "Upcoming events", area("empty", "When no event is planned")),
        titled("past", "Past events"),
        enquiry(),
        SEO,
    ], lists=["events"], hint="An event moves from upcoming to past by itself the day after it ends."),
    "careers": page("Careers", "/careers", [
        header(),
        titled("roles", "Open roles", text("button", "Button on each role"), area("empty", "When no role is open"), ref("form", "Application form", "forms")),
        titled("internships", "Internships", area("text", "Text", optional=True), strings("items", "Points"), button("button", "Button", optional=True)),
        SEO,
    ], lists=["jobs"]),
    "newsroom": page("News", "/newsroom", [
        header(),
        titled("press", "Press questions", area("text", "Text", hint="To add a link, write [link text](address).")),
        SEO,
    ], lists=["news"]),
    "futureVision": page("Future vision", "/future-vision", [
        header(),
        section("forecasts", "Forecasts", [text("skillsLabel", "Words before the skills")]),
        titled("skills", "Skills worth building", area("text", "Text", optional=True), title_text("skill"),
               button("primary", "Main button", optional=True), button("secondary", "Second button", optional=True)),
        enquiry(),
        SEO,
    ], lists=["forecasts"]),
    "knowledgeHub": page("Knowledge hub", "/knowledge-hub", [
        header(),
        titled("paths", "Learning paths", area("text", "Text", optional=True)),
        titled("glossary", "Glossary", area("text", "Text", optional=True), text("label", "Label on the search box"),
               text("placeholder", "Example in the search box", optional=True), text("empty", "When nothing matches"), text("reset", "Link to show everything")),
        titled("tools", "Tools we recommend"),
        enquiry(),
        SEO,
    ], lists=["learningPaths", "glossary", "tools"]),
    "about": page("About us", "/about", [
        header(),
        section("intro", "Why we started", [area("statement", "Large text"), area("text", "Smaller text", hint="Leave an empty line between paragraphs.")]),
        titled("values", "What we value", title_text("value", optional=True)),
        titled("team", "Team"),
        titled("timeline", "Our story"),
        titled("plans", "What we want to do next", title_text("plan", optional=True)),
        cta(),
        SEO,
    ], lists=["team", "timeline"]),
    "projects": page("Projects", "/projects", [header(), cta(), SEO], lists=["projects"]),
    "blog": page("Articles", "/blog", [
        header(),
        section("search", "Search", [text("label", "Label on the search box"), text("empty", "When nothing matches"), text("reset", "Link to show everything")]),
        section("detail", "Under each article", [text("moreTitle", "Above more articles")]),
        SEO,
    ], lists=["articles"]),
    "contact": page("Contact us", "/contact", [
        header(),
        section("details", "Contact details", [
            text("phone", "Label for phone"), text("email", "Label for email"), text("support", "Words before the support email"),
            text("office", "Label for office"), text("map", "Map link text"), text("social", "Label for social links"),
        ], hint="The phone number, email and address are under Settings, Company details."),
        titled("form", "Contact form", ref("form", "Form", "forms")),
        SEO,
    ]),
    "privacy": page("Privacy policy", "/privacy", [
        header(),
        section("policy", "Policy", [
            text("updatedLabel", "Text before the date"), date("updated", "Last changed"),
            field("markdown", "content", "Text", max=20000),
        ]),
        SEO,
    ]),
    "notFound": page("Page not found", None, [
        header(button("primary", "Main button"), button("secondary", "Second button", optional=True)),
    ]),
    # ── Settings: used on every page ─────────────────────────
    "company": page("Company details", "/contact", [
        section("company", "Company", [
            text("name", "Company name"),
            image("logo", "Logo", hint="Leave empty to keep the current logo. A wide picture with a clear background works best."),
            text("phone", "Phone"),
            field("email", "email", "Email"),
            field("email", "supportEmail", "Support email", optional=True),
            text("address", "Address"),
            link("map", "Map link", optional=True),
            text("replyTime", "How fast you reply"),
            link("url", "Website address"),
            image("share", "Picture for sharing", hint="Facebook, LinkedIn and WhatsApp show it beside a link to the website. Leave empty to keep the current one. Best at 1200 by 630 pixels."),
        ], hint="Change a detail here and it changes everywhere on the website."),
        section("social", "Social links", [rows("items", "Links", [text("label", "Name"), link("href", "Address")], item="link", optional=True)]),
    ], group="Settings"),
    "navigation": page("Menu", "/", [
        section("menu", "Main menu", [
            rows("items", "Menus", [
                text("label", "Name in the menu"),
                link("to", "Main page"),
                text("all", "Text of the link to the main page"),
                rows("columns", "Columns", [
                    text("title", "Heading", optional=True, hint="Not used for services, which use their own group names."),
                    select("source", "Links to show", [
                        ("links", "The links I add below"),
                        ("services", "All services, one column per group"),
                        ("education", "All education programs"),
                        ("researchAreas", "All research areas"),
                    ]),
                    rows("links", "Links", [text("label", "Text"), link("to", "Goes to")], item="link", optional=True),
                ], item="column"),
            ], item="menu"),
            button("button", "Main button"),
        ]),
    ], group="Settings"),
    "footer": page("Footer", "/", [
        section("links", "Links", [
            rows("columns", "Columns", [text("title", "Heading"), rows("links", "Links", [text("label", "Text"), link("to", "Goes to")], item="link")], item="column"),
        ]),
        section("newsletter", "Newsletter sign-up", [text("title", "Title"), text("placeholder", "Example in the email box", optional=True), text("button", "Button"),
            text("note", "Below the box", optional=True, max=300, hint="To add a link, write [link text](address)."),
            text("sent", "After signing up"), text("failed", "When signing up fails"),
        ]),
        section("bottom", "Last line", [rows("links", "Links", [text("label", "Text"), link("to", "Goes to")], item="link", optional=True)]),
    ], group="Settings"),
    "colors": page("Colors", "/", [
        section("colors", "Colors", [
            field("color", "brand", "Main buttons, Nepali titles and the bottom band", rule="dark"),
            field("color", "accent", "Links, icons and bands inside the page", rule="dark"),
            field("color", "ink", "Headings, footer and dark bands", rule="dark"),
            field("color", "marigold", "Yellow buttons and highlights", rule="light"),
            field("color", "sky", "Top of every page", rule="light"),
            field("color", "tint", "Light bands", rule="light"),
        ], hint="Dark colors carry white text and light colors carry dark text, so a color that would make text hard to read is not accepted. The drawing on the home page keeps its own colors."),
    ], group="Settings"),
    "labels": page("Small labels", "/", [
        section("forms", "Every form", [
            text("name", "Name field"), text("email", "Email field"), text("optional", "After optional fields"), text("choose", "Empty choice in a list"),
            text("sending", "While sending"), text("sentTitle", "After sending: title"), text("again", "After sending: link"),
            text("failed", "When sending fails", max=300, hint="To add a link, write [link text](address)."),
            text("consent", "Above the send button", optional=True, max=300, hint="To add a link, write [link text](address)."),
            text("talk", "Beside the form", max=300, hint="To add a link, write [link text](address)."),
        ]),
        section("errors", "Messages for wrong entries", [
            text("name", "No name"), text("email", "Wrong email"), text("choose", "Nothing chosen"), text("empty", "Empty field"), text("url", "Wrong link"), text("message", "No message"),
        ]),
        section("papers", "Papers", [
            text("request", "Button to ask for a copy"), text("download", "Button to download"), text("send", "Button in the request form"),
            text("sentTitle", "After asking: title"), text("sentText", "After asking: text", max=300),
        ]),
        section("general", "Other", [
            text("faqs", "Above common questions"), text("all", "First filter button"), text("retry", "Try again link"), text("close", "Close button"), text("menu", "Menu button on phones"),
        ]),
    ], group="Settings"),
}


# ── Lists ────────────────────────────────────────────────────
def collection(label, one, title, fields, *, group, path=None, slug=False, sort="position", hint=None, show=None, page=None):
    """
    title: the field shown as the name of an item
    slug:  items have an address or are chosen by other items
    sort:  "position" (the admin orders them), "-field" (newest first) or "field" (A to Z)
    show:  a second field to show in the list
    page:  where the items appear, when they have no page of their own
    """
    return {
        "label": label, "one": one, "title": title, "fields": fields, "group": group, "path": path,
        "slug": slug or bool(path), "sort": sort, "hint": hint, "show": show, "page": page or path,
    }


SUMMARY = "One line, shown in lists and in search results."

COLLECTIONS = {
    "services": collection("Services", "service", "title", [
        text("title", "Title"), nepali(),
        ref("group", "Group", "serviceGroups"),
        area("summary", "Summary", hint=SUMMARY, max=300),
        area("intro", "Introduction"),
        strings("gets", "What you get"),
        steps(),
        strings("tools", "Tools", optional=True),
        questions(),
        ref("form", "Form at the bottom", "forms"),
    ], group="Services", path="/services/{slug}", show="group"),
    "serviceGroups": collection("Service groups", "group", "title", [text("title", "Title"), area("text", "Text")],
                                group="Services", slug=True, page="/services", hint="The headings that services are sorted under."),
    "education": collection("Education programs", "program", "title", [
        text("title", "Title"), nepali(),
        area("summary", "Summary", hint=SUMMARY, max=300),
        area("intro", "Introduction"),
        text("length", "Length"),
        rows("curriculum", "What you will learn", [text("title", "Module"), strings("topics", "Topics")], item="module"),
        strings("audience", "Who it is for", hint="The first line also shows in the list of programs."),
        text("certificate", "Certificate"),
        area("certificateText", "About the certificate", optional=True),
        strings("careers", "Roles it prepares you for", optional=True),
        questions(),
        ref("form", "Form at the bottom", "forms"),
    ], group="Education", path="/education/{slug}", show="length"),
    "learningPaths": collection("Learning paths", "learning path", "title", [text("title", "Title"), area("text", "Text"), steps()],
                                group="Education", page="/knowledge-hub"),
    "glossary": collection("Glossary", "term", "term", [
        text("term", "Term"), text("full", "Full name", optional=True), area("definition", "Meaning"), text("category", "Topic"),
    ], group="Education", sort="term", show="category", page="/knowledge-hub#glossary"),
    "tools": collection("Recommended tools", "group of tools", "title", [text("title", "Title"), strings("tools", "Tools")],
                        group="Education", page="/knowledge-hub"),
    "researchAreas": collection("Research areas", "research area", "title", [
        text("title", "Title"), nepali(),
        area("summary", "Summary", hint=SUMMARY, max=300),
        area("intro", "Introduction"),
        rows("projects", "Projects", [text("title", "Name"), area("text", "Text"), text("status", "Status")], item="project"),
        refs("papers", "Papers", "papers"),
        questions(),
        ref("form", "Form at the bottom", "forms"),
    ], group="Research", path="/research/{slug}", show="summary"),
    "papers": collection("Papers", "paper", "title", [
        text("title", "Title", max=300), text("authors", "Authors"), text("year", "Year", max=20), text("category", "Topic"), area("abstract", "Summary"),
        field("file", "file", "PDF", optional=True, hint="With a PDF, visitors can download the paper. Without one, they can ask for a copy."),
    ], group="Research", slug=True, sort="-year", show="year", page="/research-library"),
    "labs": collection("Labs", "lab", "title", [text("title", "Name"), area("text", "Text"), text("lead", "Led by", optional=True)],
                       group="Research", page="/research#labs", show="lead"),
    "forecasts": collection("Forecasts", "forecast", "title", [
        text("title", "Title"), text("when", "When"), area("text", "Text"), text("skills", "Skills to learn", optional=True),
    ], group="Research", page="/future-vision", show="when"),
    "programs": collection("Programs", "program", "title", [
        text("title", "Title"), nepali(),
        select("group", "Where it is listed", [("join", "Join us"), ("partner", "Partner with us")]),
        area("summary", "Summary", hint=SUMMARY, max=300),
        area("intro", "Introduction"),
        text("offersTitle", "Heading above the offers"),
        title_text("offer", "offers", "Offers"),
        steps(),
        questions(),
        text("formTitle", "Button and form heading"),
        ref("form", "Form at the bottom", "forms"),
    ], group="Programs", path="/programs/{slug}", show="group"),
    "partnerships": collection("Partner types", "partner type", "title", [
        text("title", "Title"), area("text", "Text"), text("how", "How we work together"), link("to", "Find out more goes to"),
    ], group="Programs", page="/partnerships"),
    "events": collection("Events", "event", "title", [
        text("title", "Title"), text("type", "Type", hint="For example, Workshop."), date("start", "Date"), date("end", "Last day", optional=True, hint="Only if it runs for more than one day."),
        text("location", "Place"), area("text", "Text"), button("link", "Link", optional=True), image(),
    ], group="News and events", sort="-start", show="start", page="/events"),
    "articles": collection("Articles", "article", "title", [
        text("title", "Title"), area("excerpt", "Summary", hint=SUMMARY, max=320), text("category", "Topic"), date("published_at", "Date"),
        image("cover", "Picture"), field("markdown", "content", "Article", max=60000),
    ], group="News and events", path="/blog/{slug}", sort="-published_at", show="published_at"),
    "news": collection("News", "news item", "title", [
        text("title", "Title"), date("date", "Date"), text("category", "Topic"), area("body", "Text", hint="Leave an empty line between paragraphs."), button("link", "Link", optional=True), image(),
    ], group="News and events", sort="-date", show="date", page="/newsroom"),
    "team": collection("Team", "person", "title", [text("title", "Name"), text("role", "Role"), area("text", "About"), image("photo", "Photo")],
                       group="Company", page="/about#team", show="role"),
    "timeline": collection("Our story", "milestone", "title", [text("year", "Year", max=20), text("title", "Title"), area("text", "Text")],
                           group="Company", page="/about#timeline", show="year"),
    "projects": collection("Projects", "project", "title", [
        text("title", "Title"), text("kind", "Kind"), text("status", "Status"), area("text", "Text"), strings("points", "Points", optional=True), button("link", "Link", optional=True), image(),
    ], group="Company", page="/projects", show="status"),
    "jobs": collection("Jobs", "job", "title", [
        text("title", "Title"), text("team", "Team"), text("type", "Type", hint="For example, Full-time."), text("place", "Place"), strings("needs", "What you look for"),
    ], group="Company", page="/careers", show="type", hint="Hide a job to close it."),
    "forms": collection("Forms", "form", "title", [
        text("title", "Name", hint="Only shown here."),
        rows("fields", "Extra questions", [
            text("name", "Question"),
            select("type", "Answer", [("text", "Short text"), ("select", "Choose from a list"), ("number", "Number"), ("date", "Date"), ("url", "Link")]),
            strings("options", "Choices, for a list", optional=True),
            field("bool", "optional", "Can be left empty", optional=True),
        ], item="question", optional=True, hint="Every form already asks for a name, an email address and a message."),
        text("message", "Label on the message box"),
        field("bool", "optionalMessage", "The message can be left empty", optional=True),
        text("button", "Button"),
    ], group="Settings", slug=True, hint="Forms are chosen on each service, program and page."),
    "redirects": collection("Redirects", "redirect", "from", [link("from", "Old address"), link("to", "New address")],
                            group="Settings", show="to", hint="Sends visitors from an old address to a new one. A redirect is added for you when you change the address of a page."),
}
