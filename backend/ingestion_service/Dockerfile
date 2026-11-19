
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies used by Python database/security packages.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    git \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install shared and ingestion-service dependencies.
COPY backend/shared/requirements.txt /app/shared_requirements.txt
COPY backend/ingestion_service/requirements.txt /app/requirements.txt

RUN pip install --no-cache-dir \
    -r /app/shared_requirements.txt \
    -r /app/requirements.txt

# Copy backend source code.
COPY backend/ /app/backend/

ENV PYTHONPATH=/app:/app/backend:/app/backend/ingestion_service

EXPOSE 8000

CMD ["uvicorn", "backend.ingestion_service.main:app", "--host", "0.0.0.0", "--port", "8000"]
