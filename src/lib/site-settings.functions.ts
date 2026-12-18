import { createServerFn } from '@tanstack/react-start';

/** Only the public settings view is ever returned to the page loader. */
export const getPublicSiteSettings = createServerFn({ method: 'GET' }).handler(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabaseAdmin.from('site_settings_public')
    .select('id,maintenance_mode,maintenance_message,ai_model,updated_at,updated_by')
    .eq('id', 'default').maybeSingle();
  if (error) throw new Error('Unable to load public site settings');
  return data;
});
