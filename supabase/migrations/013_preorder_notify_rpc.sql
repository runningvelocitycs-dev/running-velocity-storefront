-- RPC aman untuk mengirim email pre-order saat kuota penuh tanpa kunci service.
create or replace function public.preorder_notify_list(p_article text)
returns table (
  code text,
  product text,
  size text,
  qty integer,
  price numeric,
  email text
)
language sql
security definer
set search_path = public
as $$
  select p.code, p.product, p.size, p.qty, p.price, p.email
  from public.preorders p
  where p.article = p_article
    and coalesce(p.notified, false) = false
    and p.email is not null
    and (select count(*) from public.preorders where article = p_article) >= 12;
$$;

grant execute on function public.preorder_notify_list(text) to anon, authenticated;

create or replace function public.preorder_mark_notified(p_code text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.preorders set notified = true where code = p_code;
$$;

grant execute on function public.preorder_mark_notified(text) to anon, authenticated;
