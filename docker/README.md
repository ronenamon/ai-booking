# Docker for Local Development

This directory will contain Docker Compose configurations for running local development services, such as:

- PostgreSQL database
- Redis cache
- Other backing services

These services can be started by running `docker-compose up` from this directory once the configuration files are added.

# Local Services

- MongoDB: mongodb://localhost:27017 (DB name: booking)
- Redis:   redis://localhost:6379
- Mailpit UI: http://localhost:8025 (SMTP on 1025)

## Commands
docker compose up -d      # start
docker compose ps         # status
docker compose logs -f    # live logs
docker compose down       # stop
docker volume ls          # see volumes
