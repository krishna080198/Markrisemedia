alter table public.projects
  add column if not exists is_published boolean not null default true,
  add column if not exists videos jsonb not null default '[]'::jsonb,
  add column if not exists seo_title text,
  add column if not exists seo_description text,
  add column if not exists social_image text,
  add column if not exists testimonial_quote text,
  add column if not exists testimonial_author text,
  add column if not exists testimonial_role text;
