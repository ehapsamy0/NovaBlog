COMPOSE = docker compose

.PHONY: help dev up down logs rebuild backend frontend install-backend install-frontend start-backend start-frontend

help:
	@echo "Common commands:"
	@echo "  make dev           # build and run backend, frontend, db via Docker (foreground)"
	@echo "  make up            # start stack in background"
	@echo "  make down          # stop stack"
	@echo "  make logs          # tail docker logs"
	@echo "  make backend       # run local Django server (requires venv)"
	@echo "  make frontend      # run local Vite dev server (requires npm install)"

dev:
	$(COMPOSE) up --build

up:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down


destroy:
	$(COMPOSE) down -v --rmi all --remove-orphans

logs:
	$(COMPOSE) logs -f

backend:
	cd blog && ./start.sh

frontend:
	cd frontend && npm run dev

install-backend:
	cd blog && pip install -r requirements.txt

install-frontend:
	cd frontend && npm install
bash:
	$(COMPOSE) exec backend bash

superuser:
	$(COMPOSE) exec backend python manage.py createsuperuser


migrate:
	$(COMPOSE) exec backend python manage.py migrate

seed:
	$(COMPOSE) exec backend python manage.py loaddata initial_data.json
test:
	$(COMPOSE) exec backend python manage.py test


makemigrations:
	$(COMPOSE) exec backend python manage.py makemigrations
