BEGIN;
-- Only the original demo names/descriptions/prices qualify; never rewrite orders.
INSERT INTO product_price_backups(product_id,name,old_price)
SELECT id,name,price FROM products WHERE (name,description,price) IN (('Espresso','Strong and bold',120),('Cappuccino','Creamy and smooth',150),('Green Tea','Fresh and healthy',130),('Croissant','Buttery and flaky',90));
UPDATE products SET price=CASE name WHEN 'Espresso' THEN 30000 WHEN 'Cappuccino' THEN 45000 WHEN 'Green Tea' THEN 35000 WHEN 'Croissant' THEN 35000 END
WHERE (name,description,price) IN (('Espresso','Strong and bold',120),('Cappuccino','Creamy and smooth',150),('Green Tea','Fresh and healthy',130),('Croissant','Buttery and flaky',90));
COMMIT;
