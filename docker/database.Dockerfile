FROM postgres:17-alpine
COPY database.sql /seed/database.sql
COPY migrations/ /seed/migrations/
COPY docker/init.sql /docker-entrypoint-initdb.d/01-init.sql
