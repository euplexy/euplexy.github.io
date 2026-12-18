CREATE OR REPLACE FUNCTION public.place_order(p_customer_name text, p_phone text, p_region text, p_address text, p_items jsonb, p_voucher_code text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user_id uuid := (select auth.uid());
  v_email text := coalesce((select auth.jwt() ->> 'email'), '');
  v_name text := trim(coalesce(p_customer_name, ''));
  v_phone text := trim(coalesce(p_phone, ''));
  v_region text := trim(coalesce(p_region, ''));
  v_address text := trim(coalesce(p_address, ''));
  v_subtotal numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_total numeric(12,2);
  v_line jsonb;
  v_lines jsonb := '[]'::jsonb;
  v_product record;
  v_qty integer;
  v_color text;
  v_option text;
  v_base numeric(12,2);
  v_voucher public.vouchers%rowtype;
  v_code text := nullif(upper(trim(coalesce(p_voucher_code, ''))), '');
  v_eligible numeric(12,2) := 0;
  v_order_id uuid;
  v_order_number text;
begin
  if v_user_id is null then raise exception 'Sign in is required to place an order.' using errcode = '42501'; end if;
  if length(v_name) < 2 or length(v_name) > 120 then raise exception 'Enter a valid customer name.'; end if;
  if length(v_email) < 3 or length(v_phone) < 8 or length(v_phone) > 24 then raise exception 'Enter valid account and phone details.'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 30 then raise exception 'The cart is empty or too large.'; end if;

  for v_line in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_line ->> 'quantity')::integer;
    if v_qty < 1 or v_qty > 20 then raise exception 'Invalid item quantity.'; end if;
    select p.id, p.name, p.category, p.price, p.discount_percent, p.discount_amount, p.colors, p.option_type, p.option_values, p.option_prices
      into v_product from public.products p
      where p.id = (v_line ->> 'product_id')::bigint and p.active = true
      for share;
    if not found then raise exception 'A product in your cart is no longer available.'; end if;
    v_color := coalesce(v_line ->> 'color', '');
    if (cardinality(v_product.colors) > 0 and not (v_color = any(v_product.colors)))
       or (cardinality(v_product.colors) = 0 and v_color <> '') then
      raise exception 'Choose an available color for each product.';
    end if;
    v_option := coalesce(v_line ->> 'option', '');
    if (v_product.option_type <> '' and not (v_option = any(v_product.option_values)))
       or (v_product.option_type = '' and v_option <> '') then
      raise exception 'Choose an available product option.';
    end if;
    if coalesce((v_product.option_prices ->> v_option)::numeric, v_product.price) <= 0 then
      raise exception 'A product price has not been set yet.';
    end if;
    v_base := greatest(0, round(coalesce((v_product.option_prices ->> v_option)::numeric, v_product.price) * (100 - v_product.discount_percent) / 100 - v_product.discount_amount, 2));
    v_subtotal := v_subtotal + v_base * v_qty;
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'product_id', v_product.id, 'product_name', v_product.name,
      'category', v_product.category, 'quantity', v_qty, 'unit_price', v_base, 'color', v_color, 'option', v_option
    ));
  end loop;

  if exists (select 1 from jsonb_array_elements(v_lines) l where l.value ->> 'category' <> 'services')
     and (length(v_region) < 2 or length(v_address) < 3) then
    raise exception 'Add your Ghana region and landmark or location for delivery.';
  end if;

  if v_code is not null then
    select * into v_voucher from public.vouchers v
      where v.code = v_code and v.active = true
        and (v.starts_at is null or v.starts_at <= now())
        and (v.expires_at is null or v.expires_at > now())
        and (v.max_redemptions is null or v.redemption_count < v.max_redemptions)
      for update;
    if not found then raise exception 'Voucher is invalid, expired, or fully redeemed.'; end if;
    if v_voucher.scope = 'all' then
      v_eligible := v_subtotal;
    else
      select coalesce(sum((l.value ->> 'unit_price')::numeric * (l.value ->> 'quantity')::integer),0)
        into v_eligible from jsonb_array_elements(v_lines) l
        where (l.value ->> 'product_id')::bigint = v_voucher.product_id;
    end if;
    if v_eligible <= 0 then raise exception 'Voucher does not apply to items in your cart.'; end if;
    v_discount := least(v_eligible, case when v_voucher.discount_type = 'percent'
      then round(v_eligible * v_voucher.discount_value / 100, 2)
      else v_voucher.discount_value end);
  end if;

  v_total := greatest(0, v_subtotal - v_discount);
  v_order_id := gen_random_uuid();
  v_order_number := 'EUP-' || to_char(now() at time zone 'UTC', 'YYMMDD') || '-' || upper(substr(replace(v_order_id::text, '-', ''), 1, 6));
  insert into public.orders (id, order_number, user_id, customer_email, customer_name, phone, region, address, subtotal, discount_total, total, voucher_code)
    values (v_order_id, v_order_number, v_user_id, v_email, v_name, v_phone, v_region, v_address, v_subtotal, v_discount, v_total, v_code);

  for v_line in select value from jsonb_array_elements(v_lines)
  loop
    insert into public.order_items (order_id, product_id, product_name, quantity, unit_price, line_total, selected_color, selected_option)
      values (v_order_id, (v_line ->> 'product_id')::bigint, v_line ->> 'product_name',
        (v_line ->> 'quantity')::integer, (v_line ->> 'unit_price')::numeric,
        (v_line ->> 'unit_price')::numeric * (v_line ->> 'quantity')::integer, coalesce(v_line ->> 'color', ''), coalesce(v_line ->> 'option', ''));
  end loop;

  if v_code is not null then
    update public.vouchers set redemption_count = redemption_count + 1 where id = v_voucher.id;
  end if;
  return jsonb_build_object('id', v_order_id, 'order_number', v_order_number, 'subtotal', v_subtotal,
    'discount_total', v_discount, 'total', v_total, 'status', 'payment pending');
end;
$function$

