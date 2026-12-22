"""Zaseban proces za slanje imejlova.

Pokretanje: ``python -m app.workers.email_worker``
Cita poslove iz Redis reda (vidi app.services.email_queue) i salje ih preko SMTP-a,
tako da HTTP zahtev ne ceka na SMTP server.
"""

import json
import logging
import smtplib
import time
from email.message import EmailMessage

import redis

from app.config import Config
from app.services.email_queue import EMAIL_QUEUE

FAILED_QUEUE = EMAIL_QUEUE + ":failed"
MAX_ATTEMPTS = 3

log = logging.getLogger("email_worker")


def send_email(cfg: type[Config], job: dict) -> None:
    msg = EmailMessage()
    msg["From"] = cfg.MAIL_SENDER
    msg["To"] = job["to"]
    msg["Subject"] = job["subject"]
    msg.set_content(job["body"])

    with smtplib.SMTP(cfg.MAIL_SERVER, cfg.MAIL_PORT, timeout=15) as smtp:
        if cfg.MAIL_USE_TLS:
            smtp.starttls()
        if cfg.MAIL_USERNAME:
            smtp.login(cfg.MAIL_USERNAME, cfg.MAIL_PASSWORD)
        smtp.send_message(msg)


def run() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(message)s")
    r = redis.Redis.from_url(Config.REDIS_URL, decode_responses=True)
    log.info("Email worker pokrenut, red: %s", EMAIL_QUEUE)

    while True:
        item = r.blpop([EMAIL_QUEUE], timeout=5)
        if item is None:
            continue
        job = json.loads(item[1])
        try:
            send_email(Config, job)
            log.info("Poslato: %s -> %s", job["subject"], job["to"])
        except Exception:  # noqa: BLE001
            job["attempts"] = job.get("attempts", 0) + 1
            log.exception("Slanje nije uspelo (pokusaj %s)", job["attempts"])
            target = EMAIL_QUEUE if job["attempts"] < MAX_ATTEMPTS else FAILED_QUEUE
            r.rpush(target, json.dumps(job))
            time.sleep(2)


if __name__ == "__main__":
    run()