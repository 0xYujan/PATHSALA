"""Checks what an admin typed against the fields in schema.py."""
import re
from datetime import date

LINK = re.compile(r"^(/(?!/)|#|https?://|mailto:|tel:)\S*$")
EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
COLOR = re.compile(r"^#[0-9a-f]{6}$")
MEDIA = re.compile(r"^(/media/[\w.-]+|https://\S+)$")
SLUG = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
MAX_ROWS = 100


class Invalid(Exception):
    pass


def luminance(color: str) -> float:
    parts = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = (c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in parts)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def string(value, limit):
    if value is None:
        return ""
    if not isinstance(value, str):
        raise Invalid("Write some text here.")
    value = value.replace("\r\n", "\n").replace("\x00", "").strip()
    if len(value) > limit:
        raise Invalid(f"Use {limit} characters or fewer. This has {len(value)}.")
    return value


def check_link(value):
    value = string(value, 500)
    if value and not LINK.match(value):
        raise Invalid("Start with / for a page on this website, or https:// for another website.")
    return value


class Checker:
    """`known` holds the names (slugs) in each list, to check fields that point at another list."""

    def __init__(self, known: dict[str, set[str]]):
        self.known = known
        self.errors: dict[str, str] = {}

    def fields(self, fields, data, path=""):
        data = data if isinstance(data, dict) else {}
        out = {}
        for f in fields:
            where = f"{path}{f['key']}"
            try:
                value = self.value(f, data.get(f["key"]), where)
                if not f["optional"] and value in ("", None, []):
                    raise Invalid("Add at least one." if f["type"] in ("strings", "rows") else "Fill this in.")
                out[f["key"]] = value
            except Invalid as problem:
                self.errors.setdefault(where, str(problem))
        return out

    def value(self, f, value, where):
        kind = f["type"]
        if kind in ("text", "nepali", "textarea", "markdown"):
            value = string(value, f["max"])
            if kind in ("text", "nepali") and "\n" in value:
                raise Invalid("Keep this on one line.")
            return value
        if kind == "bool":
            return bool(value)
        if kind == "link":
            return check_link(value)
        if kind == "email":
            value = string(value, 254)
            if value and not EMAIL.match(value):
                raise Invalid("Enter a valid email address.")
            return value
        if kind == "date":
            value = string(value, 10)
            try:
                return date.fromisoformat(value).isoformat() if value else ""
            except ValueError:
                raise Invalid("Choose a date.")
        if kind == "color":
            value = string(value, 7).lower()
            if not COLOR.match(value):
                raise Invalid("Choose a color.")
            # 4.5:1 is the contrast that the accessibility guidelines ask for.
            light = luminance(value)
            if f["rule"] == "dark" and 1.05 / (light + 0.05) < 4.5:
                raise Invalid("Choose a darker color. White text would be hard to read on this one.")
            if f["rule"] == "light" and (light + 0.05) / (luminance("#0f3538") + 0.05) < 4.5:
                raise Invalid("Choose a lighter color. Dark text would be hard to read on this one.")
            return value
        if kind == "select":
            value = string(value, 60)
            if value and value not in [o["value"] for o in f["options"]]:
                raise Invalid("Choose one of the options.")
            return value
        if kind == "ref":
            value = string(value, 120)
            if value and value not in self.known.get(f["collection"], ()):
                raise Invalid("This no longer exists. Choose another.")
            return value
        if kind == "refs":
            return [v for v in self.items(value) if v in self.known.get(f["collection"], ())]
        if kind == "strings":
            return [v for v in (string(v, 500) for v in self.items(value)) if v]
        if kind == "button":
            return self.button(value, where)
        if kind in ("image", "file"):
            return self.media(value, kind, where)
        if kind == "rows":
            return [self.fields(f["fields"], row, f"{where}.{i}.") for i, row in enumerate(self.items(value))]
        raise ValueError(f"Unknown field type {kind}")

    def items(self, value):
        if value is None:
            return []
        if not isinstance(value, list):
            raise Invalid("This should be a list.")
        if len(value) > MAX_ROWS:
            raise Invalid(f"Use {MAX_ROWS} or fewer.")
        return value

    def button(self, value, where):
        value = value if isinstance(value, dict) else {}
        label, to = string(value.get("label"), 80), string(value.get("to"), 500)
        if not label and not to:
            return None
        if not label:
            self.errors[f"{where}.label"] = "Write the text people will click."
        if not to:
            self.errors[f"{where}.to"] = "Choose where it goes."
        else:
            try:
                check_link(to)
            except Invalid as problem:
                self.errors[f"{where}.to"] = str(problem)
        return {"label": label, "to": to}

    def media(self, value, kind, where):
        value = value if isinstance(value, dict) else {}
        src = string(value.get("src"), 500)
        if not src:
            return None
        if not MEDIA.match(src):
            raise Invalid("Choose a file from the library.")
        if kind == "file":
            return {"src": src, "name": string(value.get("name"), 200)}
        alt = string(value.get("alt"), 300)
        if not alt:
            self.errors[f"{where}.alt"] = "Describe the picture for people who cannot see it."
        return {"src": src, "alt": alt}


def walk(fields, data):
    """Yields (field, container, key) for every value, including those inside rows."""
    if not isinstance(data, dict):
        return
    for f in fields:
        if f["key"] not in data:
            continue
        if f["type"] == "rows":
            for row in data[f["key"]] or []:
                yield from walk(f["fields"], row)
        else:
            yield f, data, f["key"]
