-- 005: sales_summary uses the Manila date of delivery or completion
-- and shows delivery fees separately.
-- Already applied in the live Supabase project.

create or replace view public.sales_summary
with (security_invoker = true) as
select
  (s.sold_at at time zone 'Asia/Manila')::date as day,
  count(*) as orders,
  sum(s.total_amount) as sales,
  sum(s.delivery_fee) as delivery_fees
from (
  select
    o.total_amount,
    o.delivery_fee,
    coalesce(
      (select max(h.changed_at)
         from public.order_status_history h
        where h.order_id = o.id
          and h.to_status = o.status),
      o.updated_at
    ) as sold_at
  from public.orders o
  where o.status in ('delivered', 'completed')
) s
group by 1;