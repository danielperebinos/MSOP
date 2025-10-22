# Apply database migrations
echo "Running database migrations..."
python manage.py migrate --noinput

# Collect static files
echo "Collecting static files..."
python manage.py collectstatic --noinput

# Start server
echo "Starting server..."
exec gunicorn --workers="${GUNICORN_WORKERS:-4}" --threads="${GUNICORN_THREADS:-1}" \
  -b "${GUNICORN_BIND:-0.0.0.0:8000}" --log-level info --timeout "${GUNICORN_TIMEOUT:-60}" \
  --max-requests-jitter "${MAX_REQUESTS_JITTER:-100}" --max-requests "${GUNICORN_MAX_REQUESTS:-1000}" \
  --env DJANGO_SETTINGS_MODULE=config.settings config.wsgi:application
