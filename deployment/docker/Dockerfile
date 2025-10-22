# --- Builder stage ---
FROM python:3.13-slim AS builder

# Build argument to determine if dev dependencies should be installed
ARG DEV=false

WORKDIR /app

# Install uv (ultra fast Python package installer)
RUN pip install uv

# Copy dependency files
COPY pyproject.toml uv.lock ./

# Print DEV arg for debugging
RUN echo "DEV is $DEV"

# Install all dependencies with uv, conditionally including dev dependencies
RUN if [ "$DEV" = "true" ]; then \
      uv venv && uv sync --no-cache-dir; \
    else \
      uv venv && uv sync --no-dev --no-cache-dir; \
    fi

# --- Final stage ---
FROM python:3.13-slim

# Build argument to determine if we need dev dependencies
ARG DEV=false

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y curl \
    && rm -rf /var/lib/apt/lists/*

# Copy installed packages from appropriate builder stage
COPY --from=builder /app/.venv /app/.venv

ENV PATH="/app/.venv/bin:$PATH"

# Copy project files
COPY apps ./apps
COPY config ./config
COPY manage.py ./manage.py
COPY templates ./templates
COPY deployment/docker/startup.sh ./startup.sh

# Make startup scripts executable
RUN sed -i 's/\r$//' /app/startup.sh
RUN chmod +x /app/startup.sh

EXPOSE 8000

CMD ["bash", "startup.sh"]