\set A '''00000000-0000-0000-0000-00000000000a'''
\set B '''00000000-0000-0000-0000-00000000000b'''
\set Y '''00000000-0000-0000-0000-00000000000c'''
-- Yardımcılar: bir kişi olarak sorgu çalıştırır; sonuç ya da hata kodu döner
create schema t;
create function t.kisi(k text, rol text, sorgu text) returns text language plpgsql as $$
declare r text; n bigint;
begin
  perform set_config('request.jwt.claim.sub', k, true);
  execute 'set local role ' || rol;
  begin
    if sorgu ilike 'select%' then execute sorgu into r; else execute sorgu; get diagnostics n = row_count; r := n::text; end if;
  exception when others then r := 'HATA ' || sqlstate; end;
  execute 'reset role'; return coalesce(r, 'boş');
end $$;
create table t.sonuc (ad text, tamam boolean, gelen text);
create function t.bekle(ad text, gelen text, beklenen text) returns void language sql as
  $$ insert into t.sonuc values (ad, gelen = beklenen, gelen) $$;

insert into auth.users (id, email, raw_user_meta_data) values
  (:A, 'a@x', '{"ad":"Ayse","riza":"true","yonetici":true}'), (:B, 'b@x', '{"ad":"Bora"}'), (:Y, 'y@x', '{"ad":"Y","riza":"true"}');
select t.bekle('kayıt formundan yönetici olunamaz', (select count(*)::text from public.profil where yonetici), '0');
update public.profil set yonetici = true where id = :Y;

select t.bekle('kendi kaydını yazar', t.kisi(:A, 'authenticated', $$insert into public.kayit (id, veri) values ('00000000-0000-0000-0000-00000000000a', '{"g":1}')$$), '1');
select t.bekle('onaysız kişi yazamaz', t.kisi(:B, 'authenticated', $$insert into public.kayit (id, veri) values ('00000000-0000-0000-0000-00000000000b', '{}')$$), 'HATA 42501');
select t.kisi(:B, 'authenticated', 'select public.riza_ayarla(true)');
select t.bekle('başkası adına yazamaz', t.kisi(:B, 'authenticated', $$insert into public.kayit (id, veri) values ('00000000-0000-0000-0000-00000000000c', '{}')$$), 'HATA 42501');
select t.bekle('başkasının kaydını göremez', t.kisi(:B, 'authenticated', 'select count(*) from public.kayit'), '0');
select t.bekle('başkasının kaydını değiştiremez', t.kisi(:B, 'authenticated', $$update public.kayit set veri = '{}'$$), '0');
select t.bekle('başkasının kaydını silemez', t.kisi(:B, 'authenticated', 'delete from public.kayit'), '0');
select t.bekle('yalnızca kendi profilini görür', t.kisi(:B, 'authenticated', 'select string_agg(ad, '','') from public.profil'), 'Bora');
select t.bekle('kendini yönetici yapamaz', t.kisi(:B, 'authenticated', 'update public.profil set yonetici = true'), 'HATA 42501');
select t.bekle('onay tarihini elle yazamaz', t.kisi(:B, 'authenticated', 'update public.profil set paylas = now()'), 'HATA 42501');
select t.bekle('adını değiştirir', t.kisi(:B, 'authenticated', $$update public.profil set ad = 'Bora B'$$), '1');
select t.bekle('üye listeyi göremez', t.kisi(:B, 'authenticated', 'select count(*) from public.yonetici_liste()'), 'HATA 42501');
select t.bekle('üye başkasını durduramaz', t.kisi(:B, 'authenticated', $$select public.yonetici_durdur('00000000-0000-0000-0000-00000000000a', true)$$), 'HATA 42501');
select t.bekle('üye başkasını silemez', t.kisi(:B, 'authenticated', $$select public.yonetici_sil('00000000-0000-0000-0000-00000000000a')$$), 'HATA 42501');
select t.bekle('girişsiz: ' || x, t.kisi('', 'anon', 'select count(*) from public.' || x), 'HATA 42501') from unnest(array['profil', 'kayit', 'ozet', 'yonetici_liste()']) x;
select t.bekle('girişsiz hesap silme', t.kisi('', 'anon', 'select public.hesabimi_sil()'), 'HATA 42501');
select t.bekle('auth tablosu kapalı', t.kisi(:Y, 'authenticated', 'select count(*) from auth.users'), 'HATA 42501');

select t.bekle('paylaşım onayı yokken özet yazılamaz', t.kisi(:A, 'authenticated', $$insert into public.ozet (id, gun, bugun, hafta, toplam) values ('00000000-0000-0000-0000-00000000000a', '2026-12-22', 5, 9, 99)$$), 'HATA 42501');
select t.kisi(:A, 'authenticated', 'select public.paylasim_ayarla(true)');
select t.bekle('onayla yazılır', t.kisi(:A, 'authenticated', $$insert into public.ozet (id, gun, bugun, hafta, toplam) values ('00000000-0000-0000-0000-00000000000a', '2026-12-22', 5, 9, 99)$$), '1');
select t.bekle('yönetici kayıt içeriğini göremez', t.kisi(:Y, 'authenticated', 'select count(*) from public.kayit'), '0');
select t.bekle('yönetici yalnızca onaylı sayıyı görür', t.kisi(:Y, 'authenticated', $$select string_agg(ad || ':' || paylasiyor || ':' || coalesce(toplam::text, '-'), ',' order by ad) from public.yonetici_liste()$$), 'Ayse:true:99,Bora B:false:-,Y:false:-');
select t.kisi(:A, 'authenticated', 'select public.paylasim_ayarla(false)');
select t.bekle('onay geri alınınca sayı silinir', (select count(*)::text from public.ozet), '0');

select t.kisi(:Y, 'authenticated', $$select public.yonetici_durdur('00000000-0000-0000-0000-00000000000a', true)$$);
select t.bekle('durdurulan yazamaz', t.kisi(:A, 'authenticated', $$update public.kayit set veri = '{"g":2}'$$), 'HATA 42501');
select t.bekle('durdurulan kendi kaydını okur', t.kisi(:A, 'authenticated', 'select veri::text from public.kayit'), '{"g": 1}');
select t.bekle('yönetici yöneticiyi silemez', t.kisi(:Y, 'authenticated', $$select public.yonetici_sil('00000000-0000-0000-0000-00000000000c')$$), 'HATA P0001');
select t.kisi(:Y, 'authenticated', $$select public.yonetici_sil('00000000-0000-0000-0000-00000000000a')$$);
select t.bekle('silinen hesaptan iz kalmaz', (select (select count(*) from auth.users) || '/' || (select count(*) from public.profil) || '/' || (select count(*) from public.kayit)), '2/2/0');
select t.bekle('çok büyük kayıt reddedilir', t.kisi(:B, 'authenticated', $$insert into public.kayit (id, veri) values ('00000000-0000-0000-0000-00000000000b', to_jsonb(repeat('x', 2000001)))$$), 'HATA 23514');
select t.kisi(:B, 'authenticated', $$insert into public.kayit (id, veri) values ('00000000-0000-0000-0000-00000000000b', '{}')$$);
select t.kisi(:B, 'authenticated', 'select public.riza_ayarla(false)');
select t.bekle('saklama onayı geri alınınca kayıt silinir', (select count(*)::text from public.kayit), '0');
select t.kisi(:B, 'authenticated', 'select public.hesabimi_sil()');
select t.bekle('kişi hesabını silebilir', (select count(*)::text from auth.users where email = 'b@x'), '0');

\pset format unaligned
\pset tuples_only on
select (case when tamam then 'ok   ' else 'KALDI ' end) || ad || case when tamam then '' else ' → ' || gelen end from t.sonuc;
do $$ declare k int; n int; begin select count(*) filter (where tamam is not true), count(*) into k, n from t.sonuc;
  if k > 0 then raise exception '% / % denetim kaldı', k, n; end if; raise notice '% denetimin hepsi geçti', n; end $$;
