ALTER TABLE public.implementing_acts
  ADD COLUMN IF NOT EXISTS feedback_close_alert_pending boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.close_expired_feedback_periods()
RETURNS TABLE (act_id text, newly_closed boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  WITH closed AS (
    UPDATE public.implementing_acts a
    SET status = 'feedback-closed', previous_status = 'feedback', updated_at = now(),
        feedback_close_alert_pending = true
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