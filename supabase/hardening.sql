-- =====================================================================
-- KTND Vendings: beveiliging en performance (reeds toegepast op het project)
-- =====================================================================

-- Trigger-functie hoeft niet via de API aanroepbaar te zijn
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- RLS-hulpfuncties: enkel ingelogde gebruikers
revoke execute on function public.is_owner() from public, anon;
revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_owner() to authenticated;
grant execute on function public.is_staff() to authenticated;

-- Ontbrekende indexen op foreign keys
create index if not exists machine_stock_product_id_idx on public.machine_stock (product_id);
create index if not exists machines_location_id_idx on public.machines (location_id);
create index if not exists maintenance_tickets_machine_id_idx on public.maintenance_tickets (machine_id);
create index if not exists orders_supplier_id_idx on public.orders (supplier_id);
create index if not exists products_supplier_id_idx on public.products (supplier_id);
create index if not exists restock_rounds_machine_id_idx on public.restock_rounds (machine_id);
create index if not exists sales_product_id_idx on public.sales (product_id);

-- De landingspagina en /api/lead mogen enkel de publieke contactgegevens en de intro-schakelaar lezen
revoke select on public.site_settings from anon;
grant select (email, telefoon, bereikbaarheid, intro_enabled) on public.site_settings to anon;
create policy site_settings_public_read on public.site_settings for select to anon using (id = 1);
