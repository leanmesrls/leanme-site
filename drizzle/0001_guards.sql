CREATE OR REPLACE FUNCTION "leanacademy"."enforce_pool_capacity"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  cap integer;
  used integer;
BEGIN
  IF NEW.revoked_at IS NOT NULL THEN
    RETURN NEW;
  END IF;
  PERFORM 1 FROM "leanacademy"."license_pool" WHERE id = NEW.pool_id FOR UPDATE;
  SELECT quantity INTO cap FROM "leanacademy"."license_pool" WHERE id = NEW.pool_id;
  SELECT count(*) INTO used
    FROM "leanacademy"."license_seat"
    WHERE pool_id = NEW.pool_id
      AND revoked_at IS NULL
      AND id IS DISTINCT FROM NEW.id;
  IF used >= cap THEN
    RAISE EXCEPTION 'pool_exhausted';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS "license_seat_capacity" ON "leanacademy"."license_seat";
--> statement-breakpoint
CREATE TRIGGER "license_seat_capacity"
BEFORE INSERT OR UPDATE ON "leanacademy"."license_seat"
FOR EACH ROW
EXECUTE FUNCTION "leanacademy"."enforce_pool_capacity"();
--> statement-breakpoint
CREATE OR REPLACE FUNCTION "leanacademy"."reject_second_activation"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.activated_at IS NOT NULL AND NEW.activated_at IS DISTINCT FROM OLD.activated_at THEN
    RAISE EXCEPTION 'order_already_activated';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS "commerce_reservation_one_activation" ON "leanacademy"."commerce_reservation";
--> statement-breakpoint
CREATE TRIGGER "commerce_reservation_one_activation"
BEFORE UPDATE ON "leanacademy"."commerce_reservation"
FOR EACH ROW
EXECUTE FUNCTION "leanacademy"."reject_second_activation"();
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "verification_identifier" ON "leanacademy"."verification" ("identifier");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "session_user_id" ON "leanacademy"."session" ("user_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "member_user_id" ON "leanacademy"."member" ("user_id");
