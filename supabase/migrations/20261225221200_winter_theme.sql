-- One shared appearance for signed-out visitors, members and installed clients.
BEGIN;

CREATE TABLE IF NOT EXISTS public.site_appearance (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  winter_enabled boolean NOT NULL DEFAULT false,
  revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0)
);
INSERT INTO public.site_appearance DEFAULT VALUES ON CONFLICT (singleton) DO NOTHING;
ALTER TABLE public.site_appearance ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.site_appearance FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.site_appearance TO service_role;

-- Only this transaction can update the setting and append the restricted audit entry.
CREATE OR REPLACE FUNCTION public.set_winter_theme(
  p_actor_id uuid, p_actor_discord_id text, p_session_digest text, p_recent_seconds integer,
  p_winter_enabled boolean, p_expected_revision integer
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  previous public.site_appearance;
  saved public.site_appearance;
BEGIN
  IF p_winter_enabled IS NULL OR p_expected_revision IS NULL OR p_expected_revision < 0 THEN
    RAISE SQLSTATE 'PT400' USING MESSAGE = 'Supply a theme setting and revision.';
  END IF;
  PERFORM public.lock_moderation_actor(p_actor_id, p_actor_discord_id, true);
  SELECT * INTO STRICT previous FROM public.site_appearance WHERE singleton FOR UPDATE;
  PERFORM public.require_recent_staff_session(p_actor_id, p_session_digest, p_recent_seconds);

  IF previous.revision <> p_expected_revision THEN
    RAISE SQLSTATE 'PT409' USING MESSAGE = 'Appearance changed. Review the saved setting before trying again.';
  END IF;
  IF previous.winter_enabled IS DISTINCT FROM p_winter_enabled THEN
    UPDATE public.site_appearance SET winter_enabled = p_winter_enabled, revision = revision + 1
      WHERE singleton RETURNING * INTO saved;
    INSERT INTO public.moderation_actions (actor_id, actor_discord_id, target_id, action, details)
      VALUES (p_actor_id, p_actor_discord_id, NULL, 'set_winter_theme',
        jsonb_build_object('old', previous.winter_enabled, 'new', saved.winter_enabled, 'revision', saved.revision));
  ELSE
    saved := previous;
  END IF;
  RETURN jsonb_build_object('winter_enabled', saved.winter_enabled, 'revision', saved.revision);
END;
$$;
REVOKE ALL ON FUNCTION public.set_winter_theme(uuid,text,text,integer,boolean,integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_winter_theme(uuid,text,text,integer,boolean,integer)
  TO service_role;

COMMIT;
