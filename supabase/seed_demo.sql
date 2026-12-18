-- =====================================================================
-- KTND Vendings: dummy data toevoegen (alles krijgt is_demo = true)
-- Uitvoeren in Supabase > SQL Editor.
-- Verwijderen kan altijd met het bestand unseed_demo.sql.
-- Voegt toe: 4 leveranciers, 6 locaties, 12 producten, 8 machines (DEMO-001 t/m DEMO-008),
--            stock per machine, ~120 dagen verkopen, bijvulrondes, onderhoudsmeldingen,
--            bestellingen en aanvragen.
-- =====================================================================
do $$
begin
  if exists (select 1 from public.machines where is_demo) then
    raise exception 'Er staat al dummy data in de database. Voer eerst unseed_demo.sql uit.';
  end if;
end $$;

-- Leveranciers
insert into public.suppliers (naam, contactpersoon, email, telefoon, is_demo) values
 ('Horeca Groothandel Vlaanderen','Peter Maes','bestellen@horeca-vlaanderen.example','+32 3 111 22 33',true),
 ('Dranken De Smet','Ilse De Smet','info@dranken-desmet.example','+32 3 222 33 44',true),
 ('Snack & Co','Kevin Peeters','sales@snackenco.example','+32 3 333 44 55',true),
 ('Fresh Fit Belgium','Sofie Claes','orders@freshfit.example','+32 3 444 55 66',true);

-- Locaties
insert into public.locations (naam, stad, contactpersoon, telefoon, email, adres, lat, lng, afspraken, is_demo) values
 ('Fitness Antwerp Center','Antwerpen','Jan Verbeeck','+32 470 11 11 11','jan@fitnessantwerp.example','Meir 12, 2000 Antwerpen',51.2194,4.4025,'Machine bij de ingang, plaatsing gratis.',true),
 ('Stedelijk Lyceum','Mechelen','Mevr. Goossens','+32 470 22 22 22','secretariaat@lyceum.example','Schoolstraat 5, 2800 Mechelen',51.0259,4.4776,'Enkel gezonde producten op school.',true),
 ('AZ Sint-Jozef','Gent','Dirk Willems','+32 470 33 33 33','dirk@azjozef.example','Ziekenhuislaan 1, 9000 Gent',51.0543,3.7174,'Wachtzaal, 24/7 toegang.',true),
 ('Logistiek Park Zuid','Brussel','Amina El Idrissi','+32 470 44 44 44','amina@logipark.example','Industrielaan 40, 1070 Brussel',50.8333,4.3167,'Personeelsrestaurant, bijvullen voor 8u.',true),
 ('Hotel De Kroon','Brugge','Marc Vandamme','+32 470 55 55 55','marc@dekroon.example','Markt 3, 8000 Brugge',51.2093,3.2247,'Lobby, geen glasverpakkingen.',true),
 ('Kantoor Noord','Leuven','Sarah Jacobs','+32 470 66 66 66','sarah@kantoornoord.example','Tiensestraat 100, 3000 Leuven',50.8798,4.7005,'Bijvullen op maandag en donderdag.',true);

-- Producten
insert into public.products (naam, categorie, aankoopprijs, verkoopprijs, supplier_id, emoji, is_demo)
select v.naam, v.cat, v.buy, v.sell, (select id from public.suppliers where is_demo and naam = v.sup), v.emoji, true
from (values
 ('Espresso','Koffie',0.25,1.20,'Horeca Groothandel Vlaanderen','☕'),
 ('Cappuccino','Koffie',0.35,1.60,'Horeca Groothandel Vlaanderen','☕'),
 ('Cola 33cl','Koude dranken',0.55,1.80,'Dranken De Smet','🥤'),
 ('Water 50cl','Koude dranken',0.30,1.20,'Dranken De Smet','💧'),
 ('Ice tea','Koude dranken',0.60,1.90,'Dranken De Smet','🧃'),
 ('Energiedrank','Koude dranken',0.85,2.50,'Dranken De Smet','⚡'),
 ('Chocoladereep','Snacks',0.50,1.50,'Snack & Co','🍫'),
 ('Chips','Snacks',0.55,1.70,'Snack & Co','🥔'),
 ('Koekjes','Snacks',0.45,1.40,'Snack & Co','🍪'),
 ('Appel','Gezond',0.30,1.00,'Fresh Fit Belgium','🍎'),
 ('Notenmix','Gezond',0.80,2.20,'Fresh Fit Belgium','🥜'),
 ('Yoghurtdrank','Gezond',0.70,2.00,'Fresh Fit Belgium','🥛')
) as v(naam,cat,buy,sell,sup,emoji);

-- Machines (DEMO-001 t/m DEMO-008)
insert into public.machines (naam, location_id, status, geplaatst_op, notities, is_demo)
select 'DEMO-00'||v.n, (select id from public.locations where is_demo and naam = v.loc), v.st, current_date - v.dagen, v.nt, true
from (values
 (1,'Fitness Antwerp Center','actief',300,'Combi: koffie, dranken en snacks.'),
 (2,'Stedelijk Lyceum','actief',260,'Gezonde selectie.'),
 (3,'AZ Sint-Jozef','storing',220,'Muntsysteem blokkeert soms.'),
 (4,'Logistiek Park Zuid','actief',200,null),
 (5,'Hotel De Kroon','actief',150,null),
 (6,'Kantoor Noord','actief',120,null),
 (7,'Fitness Antwerp Center','actief',90,'Tweede machine bij de kleedkamers.'),
 (8,'AZ Sint-Jozef','inactief',60,'Tijdelijk uit dienst.')
) as v(n,loc,st,dagen,nt);

-- Stock: 6 vakken per machine
insert into public.machine_stock (machine_id, vak, product_id, aantal, max_aantal, houdbaar_tot, is_demo)
select m.id, 'A'||s.k, p.id,
       case when s.k = 1 and right(m.naam,1) in ('1','4') then 2 else 3 + abs(hashtext(m.naam||s.k)) % 10 end,
       12, current_date + 20 + abs(hashtext(m.naam||p.naam)) % 60, true
from public.machines m
cross join generate_series(1,6) as s(k)
join (select naam, id, row_number() over (order by naam) rn from public.products where is_demo) p
  on p.rn = ((abs(hashtext(m.naam)) + s.k * 2) % 12) + 1
where m.is_demo;

-- Verkopen: ~120 dagen, per machine meerdere verkopen per dag
insert into public.sales (machine_id, product_id, aantal, omzet, kost, betaalmethode, verkocht_op, is_demo)
select m.id, p.id, q.aantal, round(p.verkoopprijs * q.aantal, 2), round(p.aankoopprijs * q.aantal, 2),
       (array['contactloos','bankkaart','contactloos','mobiel','contant'])[1 + abs(hashtext(m.naam||d||k)) % 5],
       (current_date - d)::timestamp + make_interval(hours => 7 + abs(hashtext(m.naam||d||k||'u')) % 13, mins => abs(hashtext(m.naam||d||k||'m')) % 60),
       true
from public.machines m
cross join generate_series(0,119) d
cross join generate_series(1,5) k
cross join lateral (select 1 + abs(hashtext(m.naam||d||k||'q')) % 2 as aantal) q
join (select id, verkoopprijs, aankoopprijs, row_number() over (order by naam) rn from public.products where is_demo) p
  on p.rn = 1 + abs(hashtext(m.naam||d||k||'p')) % 12
where m.is_demo and m.status <> 'inactief'
  and abs(hashtext(m.naam||d||k||'x')) % 10 < 7
  and (current_date - d) >= (select geplaatst_op from public.machines mm where mm.id = m.id);

-- Bijvulrondes: komende 5 dagen
insert into public.restock_rounds (datum, machine_id, volgorde, gedaan, notities, is_demo)
select current_date + ((n - 1) / 2)::int, m.id, ((n - 1) % 2)::int + 1, false, null, true
from (select id, row_number() over (order by naam) n from public.machines where is_demo and status <> 'inactief') m
where n <= 10;

-- Onderhoudsmeldingen
insert into public.maintenance_tickets (machine_id, melding, status, created_at, opgelost_op, is_demo)
select (select id from public.machines where is_demo and naam = v.m), v.melding, v.st, now() - v.ago, v.opl, true
from (values
 ('DEMO-003','Muntsysteem accepteert geen munten','open', interval '2 days', null::timestamptz),
 ('DEMO-001','Koeling maakt lawaai','in_behandeling', interval '5 days', null),
 ('DEMO-005','Vak A3 draait niet rond','open', interval '1 day', null),
 ('DEMO-002','Display flikkert','opgelost', interval '20 days', now() - interval '18 days')
) as v(m,melding,st,ago,opl);

-- Bestellingen
insert into public.orders (supplier_id, besteld_op, bedrag, status, is_demo)
select (select id from public.suppliers where is_demo and naam = v.s), current_date - v.dagen, v.bedrag, v.st, true
from (values
 ('Dranken De Smet',3,184.50,'besteld'),
 ('Snack & Co',9,96.20,'geleverd'),
 ('Fresh Fit Belgium',14,72.80,'geleverd'),
 ('Horeca Groothandel Vlaanderen',21,128.00,'geleverd')
) as v(s,dagen,bedrag,st);

-- Aanvragen (leads)
insert into public.leads (naam, bedrijf, email, telefoon, type_locatie, personen_per_dag, bericht, status, is_demo, created_at) values
 ('Lotte Hermans','Fitness Voorbeeld','lotte@voorbeeld.example','+32 470 12 34 56','Fitnesscentrum',120,'Machine bij de ingang graag.','Nieuw',true,now() - interval '3 hours'),
 ('Tom Janssens','Janssens Transport','tom@janssens.example','+32 470 23 45 67','Bedrijf',45,null,'Nieuw',true,now() - interval '1 day'),
 ('Els Wouters','Basisschool De Regenboog','els@regenboog.example','+32 470 34 56 78','School',300,'Alleen gezonde producten.','Gecontacteerd',true,now() - interval '4 days'),
 ('Bart Maes','Sporthal Noord','bart@sporthal.example','+32 470 45 67 89','Sportclub',80,null,'Plaatsing gepland',true,now() - interval '9 days'),
 ('Nina Peeters','Wachtzaal Kliniek Zuid','nina@kliniek.example','+32 470 56 78 90','Wachtzaal',60,null,'Afgewerkt',true,now() - interval '20 days');

select 'machines' tabel, count(*) from public.machines where is_demo
union all select 'verkopen', count(*) from public.sales where is_demo
union all select 'producten', count(*) from public.products where is_demo
union all select 'stock', count(*) from public.machine_stock where is_demo
union all select 'aanvragen', count(*) from public.leads where is_demo;
