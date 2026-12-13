BEGIN;
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin','staff','customer'));
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES users(id) ON DELETE RESTRICT;
CREATE INDEX IF NOT EXISTS idx_orders_customer_created ON orders(customer_id,created_at DESC);
-- Lock once and restore stock atomically. Owner identity comes from authenticated backend.
CREATE OR REPLACE FUNCTION cancel_owned_order(p_order_id UUID,p_actor_id UUID,p_actor_role TEXT,p_reason TEXT)
RETURNS JSONB LANGUAGE plpgsql AS $$
DECLARE target orders%ROWTYPE; previous_status TEXT;
BEGIN
 SELECT * INTO target FROM orders WHERE id=p_order_id AND (customer_id=p_actor_id OR p_actor_role IN ('admin','staff')) FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Order not found' USING ERRCODE='P0002'; END IF;
 IF target.status='Cancelled' THEN RETURN to_jsonb(target); END IF;
 IF target.status NOT IN ('Pending','Preparing') THEN RAISE EXCEPTION 'This order can no longer be cancelled' USING ERRCODE='P0001'; END IF;
 previous_status:=target.status;
 UPDATE orders SET status='Cancelled',cancellation_reason=p_reason,cancellation_time=NOW() WHERE id=target.id RETURNING * INTO target;
 UPDATE products p SET stock=COALESCE(p.stock,0)+i.quantity FROM (SELECT product_id,SUM(quantity)::INTEGER quantity FROM order_items WHERE order_id=target.id GROUP BY product_id) i WHERE p.id=i.product_id;
 INSERT INTO order_logs(order_id,old_status,new_status,changed_by,notes) VALUES(target.id,previous_status,'Cancelled',p_actor_id,p_reason);
 RETURN to_jsonb(target);
END;
$$;
REVOKE EXECUTE ON FUNCTION cancel_owned_order(UUID,UUID,TEXT,TEXT) FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='cafe_api') THEN GRANT EXECUTE ON FUNCTION cancel_owned_order(UUID,UUID,TEXT,TEXT) TO cafe_api; END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN GRANT EXECUTE ON FUNCTION cancel_owned_order(UUID,UUID,TEXT,TEXT) TO service_role; END IF;
END $$;
NOTIFY pgrst,'reload schema';
COMMIT;
