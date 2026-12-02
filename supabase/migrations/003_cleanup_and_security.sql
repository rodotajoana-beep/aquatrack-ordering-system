-- 003_cleanup_and_security.sql

-- 1. Remove leftovers from the first schema (not used by any trigger or policy).
drop function if exists public.place_order(text, text, text, date, text, text, jsonb);
drop function if exists public.enforce_order_rules();
drop function if exists public.get_my_role();

-- 2. Save the product name on each order item, so deactivated products still show in old orders.
alter table public.order_items add column if not exists product_name text;

update public.order_items oi
   set product_name = p.name
  from public.products p
 where p.id = oi.product_id and oi.product_name is null;

-- 3. place_order: unchanged, except it now saves product_name.
create or replace function public.place_order(
  p_order_type order_type, p_items jsonb, p_idempotency_key uuid,
  p_address text default null, p_phone text default null,
  p_date date default null, p_slot text default null)
returns uuid
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  c_delivery_fee constant numeric := 30;
  v_uid      uuid := auth.uid();
  v_order_id uuid;
  v_total    numeric(10,2) := 0;
  v_fee      numeric(10,2) := 0;
  v_unlock   boolean := false;
  v_addon    boolean := false;
  v_item     record;
  v_prod     record;
begin
  if v_uid is null or public.my_role() is distinct from 'customer' then
    raise exception 'Only customers can place orders';
  end if;

  select id into v_order_id from public.orders
   where customer_id = v_uid and idempotency_key = p_idempotency_key;
  if found then return v_order_id; end if;

  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  if p_order_type = 'delivery' then
    if coalesce(trim(p_address), '') = '' or coalesce(trim(p_phone), '') = ''
       or p_date is null or coalesce(trim(p_slot), '') = '' then
      raise exception 'Delivery orders need address, phone, date and time slot';
    end if;
    v_fee := c_delivery_fee;
  end if;

  insert into public.orders (customer_id, order_type, total_amount, idempotency_key)
  values (v_uid, p_order_type, 0, p_idempotency_key)
  returning id into v_order_id;

  for v_item in
    select (e->>'product_id')::uuid as product_id, (e->>'quantity')::int as quantity
    from jsonb_array_elements(p_items) e
    order by 1
  loop
    if v_item.quantity is null or v_item.quantity <= 0 then
      raise exception 'Invalid quantity';
    end if;

    select * into v_prod from public.products
     where id = v_item.product_id and is_active
     for update;
    if not found then raise exception 'Product not available'; end if;
    if v_prod.stock < v_item.quantity then
      raise exception 'Not enough stock for %', v_prod.name;
    end if;

    if v_prod.unlocks_addons then v_unlock := true; end if;
    if v_prod.category = 'addon' then v_addon := true; end if;

    update public.products set stock = stock - v_item.quantity where id = v_prod.id;
    insert into public.order_items (order_id, product_id, product_name, quantity, unit_price)
    values (v_order_id, v_prod.id, v_prod.name, v_item.quantity, v_prod.price);
    v_total := v_total + v_prod.price * v_item.quantity;
  end loop;

  if v_addon and not v_unlock then
    raise exception 'Add-ons need a refill or a brand-new container with water in the same order';
  end if;

  update public.orders
     set total_amount = v_total + v_fee, delivery_fee = v_fee
   where id = v_order_id;

  if p_order_type = 'delivery' then
    insert into public.deliveries (order_id, address, contact_phone, requested_date, time_slot)
    values (v_order_id, trim(p_address), trim(p_phone), p_date, trim(p_slot));
  end if;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by)
  values (v_order_id, null, 'pending', v_uid);

  return v_order_id;
end $function$;

-- 4. Only logged-in users may run the functions (anonymous users may not).
revoke execute on function public.place_order(order_type, jsonb, uuid, text, text, date, text) from public, anon;
revoke execute on function public.change_order_status(uuid, order_status, text) from public, anon;
revoke execute on function public.assign_delivery(uuid, uuid) from public, anon;
revoke execute on function public.my_role() from public, anon;
revoke execute on function public.owns_order(uuid) from public, anon;
revoke execute on function public.is_assigned_to(uuid) from public, anon;

grant execute on function public.place_order(order_type, jsonb, uuid, text, text, date, text) to authenticated;
grant execute on function public.change_order_status(uuid, order_status, text) to authenticated;
grant execute on function public.assign_delivery(uuid, uuid) to authenticated;
grant execute on function public.my_role() to authenticated;
grant execute on function public.owns_order(uuid) to authenticated;
grant execute on function public.is_assigned_to(uuid) to authenticated;