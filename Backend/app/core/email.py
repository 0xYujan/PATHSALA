"""Emails to the company about new messages. Off until the SMTP settings are filled in."""
import logging
from email.message import EmailMessage

import aiosmtplib

from .config import settings

log = logging.getLogger("uvicorn.error")


async def send_email(subject: str, text: str, reply_to: str | None = None) -> None:
    mail = EmailMessage()
    # A line break would start a new header.
    mail["Subject"] = " ".join(subject.split())
    mail["From"] = settings.SMTP_USER
    mail["To"] = settings.NOTIFY_EMAIL
    if reply_to:
        mail["Reply-To"] = reply_to
    mail.set_content(text)
    await aiosmtplib.send(
        mail,
        hostname=settings.SMTP_HOST,
        port=settings.SMTP_PORT,
        username=settings.SMTP_USER,
        password=settings.SMTP_PASS,
        # Port 465 is encrypted from the start. Other ports switch to encryption first.
        use_tls=settings.SMTP_PORT == 465,
        start_tls=settings.SMTP_PORT != 465,
        timeout=20,
    )


async def send_contact_alert(name: str, email: str, message: str, link: str) -> None:
    """Runs after the visitor has their answer. The message is already saved if this fails."""
    if not settings.email_enabled:
        return
    try:
        await send_email(f"New message from {name}", f"{message}\n\nFrom {name}, {email}\nOpen it in the admin panel: {link}", reply_to=email)
    except Exception as problem:
        log.error("The email alert for a new message was not sent: %s", problem)
