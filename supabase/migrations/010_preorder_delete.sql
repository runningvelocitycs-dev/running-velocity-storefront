-- Admin bisa menghapus pre-order sehingga langsung hilang dari daftar publik.
drop policy if exists "preorders_admin_delete" on public.preorders;
create policy "preorders_admin_delete" on public.preorders for delete
  to authenticated using (public.is_admin());

grant delete on public.preorders to authenticated;
