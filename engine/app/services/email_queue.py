"""Slanje imejlova ne blokira HTTP zahtev: posao se stavlja u Redis red,
a zaseban proces (app.workers.email_worker) ga preuzima i salje."""

import json

from ..extensions import redis_client

EMAIL_QUEUE = "queue:email"


def enqueue_email(to: str, subject: str, body: str) -> None:
    redis_client.rpush(EMAIL_QUEUE, json.dumps({"to": to, "subject": subject, "body": body}))
