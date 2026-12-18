-- =====================================================================
-- KTND Vendings: dummy data verwijderen
-- Verwijdert enkel rijen met is_demo = true. Je echte data blijft staan.
-- Uitvoeren in Supabase > SQL Editor.
-- =====================================================================
begin;

delete from public.sales where is_demo;
delete from public.restock_rounds where is_demo;
delete from public.maintenance_tickets where is_demo;
delete from public.machine_stock where is_demo;
delete from public.orders where is_demo;
delete from public.machines where is_demo;
delete from public.products where is_demo;
delete from public.locations where is_demo;
delete from public.suppliers where is_demo;
delete from public.leads where is_demo;

commit;

select 'sales' as tabel, count(*) from public.sales where is_demo
union all select 'machines', count(*) from public.machines where is_demo
union all select 'products', count(*) from public.products where is_demo
union all select 'locations', count(*) from public.locations where is_demo
union all select 'suppliers', count(*) from public.suppliers where is_demo
union all select 'leads', count(*) from public.leads where is_demo;
