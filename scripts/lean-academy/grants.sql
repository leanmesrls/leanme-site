-- Eseguire con il ruolo che possiede lo schema, dopo le migration.
-- Sostituire leanacademy_app se il ruolo applicativo Neon ha un altro nome.
GRANT USAGE ON SCHEMA leanacademy TO leanacademy_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA leanacademy TO leanacademy_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA leanacademy TO leanacademy_app;
