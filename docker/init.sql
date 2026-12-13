CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
\i /seed/database.sql
\i /seed/migrations/001_add_cancellation_reason.sql
\i /seed/migrations/002_add_order_logs_and_fields.sql
\i /seed/migrations/003_update_sample_prices_php.sql
\i /seed/migrations/004_add_ready_for_pickup_status.sql
\i /seed/migrations/005_add_served_status.sql
\i /seed/migrations/006_add_performance_indexes.sql
\i /seed/migrations/007_vietnam_checkout.sql
\i /seed/migrations/008_demo_prices_vnd.sql
\i /seed/migrations/009_customer_accounts.sql
DELETE FROM users WHERE username = 'jireh';
CREATE ROLE cafe_api NOLOGIN;
GRANT EXECUTE ON FUNCTION cancel_owned_order(UUID,UUID,TEXT,TEXT) TO cafe_api;
GRANT USAGE ON SCHEMA public TO cafe_api;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO cafe_api;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO cafe_api;
