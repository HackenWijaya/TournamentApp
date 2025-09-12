# Makefile untuk memudahkan penggunaan Docker

# Variabel
DOCKER_COMPOSE = docker-compose
DOCKER_COMPOSE_DEV = docker-compose -f docker-compose.dev.yml
DOCKER_COMPOSE_PROD = docker-compose -f docker-compose.prod.yml

# Target default
.PHONY: help
help:
	@echo "Perintah yang tersedia:"
	@echo "  dev          - Jalankan aplikasi dalam mode development"
	@echo "  prod         - Jalankan aplikasi dalam mode production"
	@echo "  build        - Bangun image Docker"
	@echo "  up           - Jalankan layanan dalam mode detached"
	@echo "  down         - Hentikan dan hapus layanan"
	@echo "  logs         - Tampilkan log layanan"
	@echo "  clean        - Bersihkan volume Docker"
	@echo "  migrate      - Jalankan migrasi database"
	@echo "  seed         - Jalankan seeding database"

# Development
.PHONY: dev
dev:
	$(DOCKER_COMPOSE_DEV) up

.PHONY: dev-build
dev-build:
	$(DOCKER_COMPOSE_DEV) build

.PHONY: dev-up
dev-up:
	$(DOCKER_COMPOSE_DEV) up -d

.PHONY: dev-down
dev-down:
	$(DOCKER_COMPOSE_DEV) down

.PHONY: dev-logs
dev-logs:
	$(DOCKER_COMPOSE_DEV) logs -f

# Production
.PHONY: prod
prod:
	$(DOCKER_COMPOSE_PROD) up

.PHONY: prod-build
prod-build:
	$(DOCKER_COMPOSE_PROD) build

.PHONY: prod-up
prod-up:
	$(DOCKER_COMPOSE_PROD) up -d

.PHONY: prod-down
prod-down:
	$(DOCKER_COMPOSE_PROD) down

.PHONY: prod-logs
prod-logs:
	$(DOCKER_COMPOSE_PROD) logs -f

# Umum
.PHONY: build
build:
	$(DOCKER_COMPOSE) build

.PHONY: up
up:
	$(DOCKER_COMPOSE) up -d

.PHONY: down
down:
	$(DOCKER_COMPOSE) down

.PHONY: logs
logs:
	$(DOCKER_COMPOSE) logs -f

.PHONY: clean
clean:
	$(DOCKER_COMPOSE) down -v

# Database
.PHONY: migrate
migrate:
	$(DOCKER_COMPOSE_DEV) exec app npx prisma migrate deploy

.PHONY: seed
seed:
	$(DOCKER_COMPOSE_DEV) exec app npx prisma db seed

# Shell
.PHONY: shell
shell:
	$(DOCKER_COMPOSE_DEV) exec app sh

.PHONY: db-shell
db-shell:
	$(DOCKER_COMPOSE_DEV) exec db psql -U postgres -d tournament