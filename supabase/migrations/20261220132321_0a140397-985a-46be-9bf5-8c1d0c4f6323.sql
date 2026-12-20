CREATE TABLE public.memory_purge_queue (
  entity_id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.memory_purge_queue TO service_role;
ALTER TABLE public.memory_purge_queue ENABLE ROW LEVEL SECURITY;