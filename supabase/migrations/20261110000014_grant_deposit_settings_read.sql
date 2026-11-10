grant select on public.deposit_settings to authenticated, service_role;

revoke insert, update, delete on public.deposit_settings from authenticated;
