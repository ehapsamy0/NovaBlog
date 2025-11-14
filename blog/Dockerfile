# Use a lightweight Python image
FROM python:3.12-slim

# Set environment vars
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Create and set workdir
WORKDIR /app

# Install system dependencies (for psycopg2 and others)
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       build-essential \
       libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy project code
COPY . /app/

# Expose port (Django runs on 8000)
EXPOSE 8000

# Default command (dev server)
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
