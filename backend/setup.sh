#!/usr/bin/env bash
set -euo pipefail

if [ ! -d ".venv" ]; then
  /opt/homebrew/bin/python3 -m venv .venv
fi

source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt

python manage.py makemigrations
python manage.py migrate
python manage.py seed_data

python manage.py runserver
