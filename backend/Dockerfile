# ==============================================================================
# Single command to build and run the entire application (Frontend + Backend):
#
#   docker compose up --build
#
# Or to build and run this backend container standalone:
#   docker build -t ugo-backend ./backend
#   docker run -p 8000:8000 ugo-backend
# ==============================================================================

FROM python:3.11-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app/ ./app/

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
