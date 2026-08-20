-- El cliente puede editar sus datos personales, pero no elevar su propio rol.
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
