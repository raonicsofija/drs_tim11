FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FLASK_APP=wsgi.py

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

# Primeni migracije pa pokreni server. Socket.IO zahteva 1 proces; konkurentnost daju thread-ovi,
# a WebSocket podrzava simple-websocket.
CMD ["sh", "-c", "flask db upgrade && gunicorn -w 1 --threads 100 -b 0.0.0.0:5000 wsgi:app"]
