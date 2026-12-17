USE pawcare_db;
SELECT id, check_in_date, status, reschedule_count, total_price, total_fee, discount, final_amount
FROM stays WHERE id IN (1,2,3,10,11,12,14) ORDER BY id;
SELECT stay_id, old_date, new_date, days_before, fee, changed_on FROM reschedule_logs ORDER BY id;
SELECT check_in_date, COUNT(*) AS completed, SUM(total_price) AS gross, SUM(total_fee) AS fees,
       SUM(discount) AS discounts, SUM(final_amount) AS net
FROM stays WHERE status='COMPLETED' AND check_in_date='2026-12-29' GROUP BY check_in_date;
SELECT check_in_date, kennel_type, COUNT(*) AS used FROM stays
WHERE status='BOOKED' AND check_in_date IN ('2026-12-26','2026-12-31')
GROUP BY check_in_date, kennel_type ORDER BY check_in_date, kennel_type;
