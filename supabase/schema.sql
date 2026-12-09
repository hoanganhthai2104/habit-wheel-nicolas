-- Each Google-authenticated user owns one saved wheel per month.
create table if not exists public.habit_months (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  month_start date not null check (extract(day from month_start) = 1),
  wheel jsonb not null check (
    jsonb_typeof(wheel) = 'object'
    and wheel ?& array['names', 'marks']
    and jsonb_typeof(wheel -> 'names') = 'array'
    and jsonb_typeof(wheel -> 'marks') = 'object'
  ),
  primary key (user_id, month_start)
);

alter table public.habit_months enable row level security;
revoke all on public.habit_months from public, anon, authenticated;
grant select, insert, update on public.habit_months to authenticated;

drop policy if exists "Read own wheels" on public.habit_months;
create policy "Read own wheels" on public.habit_months
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Insert own wheels" on public.habit_months;
create policy "Insert own wheels" on public.habit_months
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Update own wheels" on public.habit_months;
create policy "Update own wheels" on public.habit_months
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table if not exists public.organization_invites (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  token text not null unique,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.organization_invites enable row level security;
revoke all on public.organizations, public.organization_members, public.organization_invites from public, anon, authenticated;
grant select, insert, update, delete on public.organizations to authenticated;
grant select, insert, delete on public.organization_members to authenticated;
grant select, insert, delete on public.organization_invites to authenticated;

create or replace function public.is_org_member(org_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.organization_members m where m.organization_id=org_id and m.user_id=auth.uid()) $$;

create or replace function public.is_org_owner(org_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.organizations o where o.id=org_id and o.owner_id=auth.uid()) $$;

drop policy if exists "Read organizations" on public.organizations;
create policy "Read organizations" on public.organizations for select to authenticated using (public.is_org_member(id));
drop policy if exists "Create organizations" on public.organizations;
create policy "Create organizations" on public.organizations for insert to authenticated with check (owner_id=auth.uid());
drop policy if exists "Manage owned organizations" on public.organizations;
create policy "Manage owned organizations" on public.organizations for update to authenticated using (owner_id=auth.uid()) with check (owner_id=auth.uid());
drop policy if exists "Delete owned organizations" on public.organizations;
create policy "Delete owned organizations" on public.organizations for delete to authenticated using (owner_id=auth.uid());

drop policy if exists "Read organization members" on public.organization_members;
create policy "Read organization members" on public.organization_members for select to authenticated using (public.is_org_member(organization_id));
drop policy if exists "Manage organization members" on public.organization_members;
create policy "Manage organization members" on public.organization_members for insert to authenticated with check (public.is_org_owner(organization_id) and role='member');
drop policy if exists "Remove organization members" on public.organization_members;
create policy "Remove organization members" on public.organization_members for delete to authenticated using (public.is_org_owner(organization_id) or user_id=auth.uid());

drop policy if exists "Manage organization invites" on public.organization_invites;
create policy "Manage organization invites" on public.organization_invites for select to authenticated using (public.is_org_owner(organization_id));
create policy "Create organization invites" on public.organization_invites for insert to authenticated with check (public.is_org_owner(organization_id) and created_by=auth.uid());
create policy "Delete organization invites" on public.organization_invites for delete to authenticated using (public.is_org_owner(organization_id));

create or replace function public.create_organization(org_name text)
returns public.organizations language plpgsql security definer set search_path = public
as $$ declare result public.organizations; begin
  insert into public.organizations(name, owner_id) values (trim(org_name), auth.uid()) returning * into result;
  insert into public.organization_members(organization_id,user_id,role) values(result.id,auth.uid(),'owner');
  return result;
end $$;

create or replace function public.join_organization(invite_token text)
returns public.organizations language plpgsql security definer set search_path = public
as $$ declare invite public.organization_invites; result public.organizations; begin
  select * into invite from public.organization_invites where token=invite_token and expires_at>now();
  if invite.id is null then raise exception 'Invite is invalid or expired'; end if;
  insert into public.organization_members(organization_id,user_id,role) values(invite.organization_id,auth.uid(),'member') on conflict do nothing;
  select * into result from public.organizations where id=invite.organization_id;
  return result;
end $$;

grant execute on function public.create_organization(text), public.join_organization(text) to authenticated;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  email text,
  avatar_url text,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
drop policy if exists "Read organization profiles" on public.profiles;
create policy "Read organization profiles" on public.profiles for select to authenticated using (
  user_id = auth.uid() or exists (
    select 1 from public.organization_members mine
    join public.organization_members theirs on theirs.organization_id = mine.organization_id
    where mine.user_id = auth.uid() and theirs.user_id = profiles.user_id
  )
);
drop policy if exists "Manage own profile" on public.profiles;
create policy "Manage own profile" on public.profiles for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile" on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Read organization wheels" on public.habit_months;
create policy "Read organization wheels" on public.habit_months for select to authenticated using (
  user_id=auth.uid() or exists (
    select 1 from public.organization_members mine
    join public.organization_members theirs on theirs.organization_id=mine.organization_id
    where mine.user_id=auth.uid() and theirs.user_id=habit_months.user_id
  )
);
