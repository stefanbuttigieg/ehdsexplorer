import { createClient } from "@supabase/supabase-js";
import { corsHeaders } from "@supabase/supabase-js/cors";

export async function requireVerifiedSession(req: Request): Promise<Response | null> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  const deny = () => new Response(JSON.stringify({ error: 'Complete two-step verification before continuing', code: 'MFA_REQUIRED' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (!token) return deny();
  const client = createClient(process.env["SUPABASE_URL"] ?? '', (process.env["SUPABASE_PUBLISHABLE_KEY"] || process.env["SUPABASE_ANON_KEY"]) ?? '', { global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: user, error: authError } = await client.auth.getUser(token);
  if (authError || !user.user) return deny();
  const { data: verified, error } = await client.rpc('is_mfa_session_verified');
  return error || verified !== true ? deny() : null;
}