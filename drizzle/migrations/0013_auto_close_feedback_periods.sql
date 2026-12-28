DROP FUNCTION IF EXISTS public.close_expired_feedback_periods();

-- Last day of a feedback period: "dd Month yyyy" or "dd Month yyyy - dd Month yyyy". NULL when unreadable.
CREATE OR REPLACE FUNCTION public.feedback_period_end(deadline text)
RETURNS date
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
BEGIN
  IF deadline IS NULL OR btrim(deadline) = '' THEN
    RETURN NULL;
  END IF;
  RETURN to_date(btrim(regexp_replace(deadline, '^.*\s[-–—]\s', '')), 'DD FMMonth YYYY');
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$;

-- Closes acts whose feedback period has ended and returns every act whose comments
-- still need a refresh after closing (newly closed first).
CREATE FUNCTION public.close_expired_feedback_periods()
RETURNS TABLE (act_id text, newly_closed boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  WITH closed AS (
    UPDATE public.implementing_acts a
    SET status = 'feedback-closed', previous_status = 'feedback', updated_at = now()
    WHERE a.status = 'feedback'
      AND public.feedback_period_end(a.feedback_deadline) < CURRENT_DATE
    RETURNING a.id
  )
  SELECT c.id, true FROM closed c
  UNION ALL
  SELECT a.id, false
  FROM public.implementing_acts a
  LEFT JOIN public.implementing_act_feedback_analysis f ON f.implementing_act_id = a.id
  WHERE a.status = 'feedback-closed'
    AND public.feedback_period_end(a.feedback_deadline) < CURRENT_DATE
    AND (f.last_synced_at IS NULL
         OR f.last_synced_at::date <= public.feedback_period_end(a.feedback_deadline));
END;
$$;

REVOKE ALL ON FUNCTION public.close_expired_feedback_periods() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.close_expired_feedback_periods() TO service_role;

DO $$ BEGIN PERFORM cron.unschedule('close-expired-feedback-periods'); EXCEPTION WHEN OTHERS THEN NULL; END $$;
DO $$ BEGIN PERFORM cron.unschedule('sync-act-feedback-daily'); EXCEPTION WHEN OTHERS THEN NULL; END $$;

-- Safety net: close in the database even if the comment refresh cannot run.
SELECT cron.schedule(
  'close-expired-feedback-periods',
  '0 2 * * *',
  $job$SELECT count(*) FROM public.close_expired_feedback_periods();$job$
);

SELECT cron.schedule(
  'sync-act-feedback-daily',
  '0 3 * * *',
  $job$select net.http_post(url:='https://lmjjghvrjgffmbidajih.supabase.co/functions/v1/sync-act-feedback',headers:=jsonb_build_object('Content-Type','application/json','x-cron-token',s.cron_token),body:='{"scheduled":true}'::jsonb,timeout_milliseconds:=180000) from public.implementation_agent_settings s where s.id=true$job$
);