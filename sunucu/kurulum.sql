-- Zikirmatik hesapları: tablolar ve erişim kuralları (Supabase > SQL Editor'da bir kez çalıştırılır).
-- İlke: herkes yalnızca kendi kaydını görür. Yönetici hesap listesini ve YALNIZCA paylaşmaya onay
-- verenlerin üç toplam sayısını görür; kimsenin kaydının içeriğini (kayit) göremez.
begin;

create table public.profil (
  id uuid primary key references auth.users on delete cascade,
  ad text not null default '' check (char_length(ad) <= 60),
  olusma timestamptz not null default now(),
  riza timestamptz,           -- kayıtların hesapta saklanmasına açık onay
  paylas timestamptz,         -- sayıların yöneticiyle paylaşılmasına ayrı onay; boşsa paylaşılmaz
  yonetici boolean not null default false,
  durduruldu boolean not null default false
);
create table public.kayit (
  id uuid primary key references public.profil on delete cascade,
  veri jsonb not null check (octet_length(veri::text) <= 2000000),
  guncel timestamptz not null default now()
);
create table public.ozet (
  id uuid primary key references public.profil on delete cascade,
  gun date not null,
  bugun integer not null check (bugun between 0 and 10000000),
  hafta integer not null check (hafta between 0 and 70000000),
  toplam bigint not null check (toplam between 0 and 100000000000),
  guncel timestamptz not null default now()
);
alter table public.profil enable row level security;
alter table public.kayit enable row level security;
alter table public.ozet enable row level security;

-- Varsayılan izinler kaldırılır, yalnızca gerekenler verilir
revoke all on public.profil, public.kayit, public.ozet from public, anon, authenticated;
grant select on public.profil to authenticated;
grant update (ad) on public.profil to authenticated;
grant select, insert, update, delete on public.kayit, public.ozet to authenticated;

create function public.yazabilir() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profil p where p.id = auth.uid() and p.riza is not null and not p.durduruldu)
$$;
create function public.paylasiyor() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profil p where p.id = auth.uid() and p.paylas is not null)
$$;
create function public.yonetici_mi() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profil p where p.id = auth.uid() and p.yonetici and not p.durduruldu)
$$;

create policy profil_oku on public.profil for select to authenticated using (id = auth.uid());
create policy profil_ad on public.profil for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Durdurulan kişi yazamaz ama kendi kaydını okuyup silebilir
create policy kayit_oku on public.kayit for select to authenticated using (id = auth.uid());
create policy kayit_sil on public.kayit for delete to authenticated using (id = auth.uid());
create policy kayit_ekle on public.kayit for insert to authenticated with check (id = auth.uid() and public.yazabilir());
create policy kayit_yaz on public.kayit for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and public.yazabilir());
create policy ozet_oku on public.ozet for select to authenticated using (id = auth.uid());
create policy ozet_sil on public.ozet for delete to authenticated using (id = auth.uid());
create policy ozet_ekle on public.ozet for insert to authenticated
  with check (id = auth.uid() and public.yazabilir() and public.paylasiyor());
create policy ozet_yaz on public.ozet for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and public.yazabilir() and public.paylasiyor());

-- Yeni hesap: profil açılır. Yöneticilik kayıt formundan istenemez.
create function public.yeni_hesap() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profil (id, ad, riza)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'ad', ''), 60),
          case when new.raw_user_meta_data ->> 'riza' = 'true' then now() end);
  return new;
end $$;
create trigger zikirmatik_yeni_hesap after insert on auth.users for each row execute function public.yeni_hesap();

-- Onaylar. Geri alınınca ilgili veri hemen silinir.
create function public.riza_ayarla(ver boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.profil set riza = case when ver then coalesce(riza, now()) end,
    paylas = case when ver then paylas end where id = auth.uid();
  if not ver then
    delete from public.kayit where id = auth.uid();
    delete from public.ozet where id = auth.uid();
  end if;
end $$;
create function public.paylasim_ayarla(ver boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.profil set paylas = case when ver then coalesce(paylas, now()) end
    where id = auth.uid() and (riza is not null or not ver);
  if not ver then delete from public.ozet where id = auth.uid(); end if;
end $$;
create function public.hesabimi_sil() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'giriş gerekli' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- Yönetici işlemleri
create function public.yonetici_liste() returns table (
  id uuid, ad text, eposta text, olusma timestamptz, son_giris timestamptz, yonetici boolean, durduruldu boolean,
  paylasiyor boolean, gun date, bugun integer, hafta integer, toplam bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.yonetici_mi() then raise exception 'yetki yok' using errcode = '42501'; end if;
  return query
    select p.id, p.ad, u.email::text, p.olusma, u.last_sign_in_at, p.yonetici, p.durduruldu,
           p.paylas is not null, o.gun, o.bugun, o.hafta, o.toplam
    from public.profil p join auth.users u on u.id = p.id
    left join public.ozet o on o.id = p.id and p.paylas is not null
    order by p.olusma desc;
end $$;
create function public.yonetici_durdur(kisi uuid, durdur boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.yonetici_mi() then raise exception 'yetki yok' using errcode = '42501'; end if;
  update public.profil p set durduruldu = durdur where p.id = kisi and not p.yonetici;
  if not found then raise exception 'bu hesap değiştirilemez'; end if;
end $$;
create function public.yonetici_sil(kisi uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.yonetici_mi() then raise exception 'yetki yok' using errcode = '42501'; end if;
  delete from auth.users u using public.profil p where u.id = kisi and p.id = u.id and not p.yonetici;
  if not found then raise exception 'bu hesap silinemez'; end if;
end $$;

revoke all on function public.yazabilir(), public.paylasiyor(), public.yonetici_mi(), public.yeni_hesap(),
  public.riza_ayarla(boolean), public.paylasim_ayarla(boolean), public.hesabimi_sil(), public.yonetici_liste(),
  public.yonetici_durdur(uuid, boolean), public.yonetici_sil(uuid) from public, anon, authenticated;
grant execute on function public.yazabilir(), public.paylasiyor(), public.yonetici_mi(),
  public.riza_ayarla(boolean), public.paylasim_ayarla(boolean), public.hesabimi_sil(), public.yonetici_liste(),
  public.yonetici_durdur(uuid, boolean), public.yonetici_sil(uuid) to authenticated;
commit;

-- İlk yönetici, hesap açıldıktan sonra yalnızca buradan atanır (e-postayı değiştirip çalıştır):
-- update public.profil set yonetici = true where id = (select id from auth.users where email = 'E-POSTA');
