-- Remove privileges that the storefront and admin browser never require.
-- Existing row policies and column-level update grants remain in force.
revoke truncate, references, trigger on table
  public.products, public.orders, public.order_items, public.profiles,
  public.store_admins, public.site_settings, public.vouchers, public.customer_feedback
  from anon, authenticated;
