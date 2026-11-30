-- 004_sales_summary_security.sql
-- The view read the orders table with its owner's rights, which skipped row level security.
-- It now runs with the caller's rights, so staff see all sales and logged-out users see nothing.
alter view public.sales_summary set (security_invoker = true);

revoke all on public.sales_summary from anon;
revoke insert, update, delete, truncate, references, trigger on public.sales_summary from authenticated;