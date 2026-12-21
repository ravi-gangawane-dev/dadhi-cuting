-- Allow owners and managers to delete expense categories when expenses are enabled.
grant delete on public.expense_categories to authenticated;

drop policy if exists operational_delete on public.expense_categories;
create policy operational_delete on public.expense_categories for delete to authenticated
  using(private.has_role(salon_id,array['owner','manager']) and private.feature_enabled(salon_id,'expenses'));
