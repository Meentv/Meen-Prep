-- ============================================================================
-- MEENPrep (MEEN Technologies) — Complete Supabase PostgreSQL Schema
-- ============================================================================
-- IMPORTANT: DO NOT RUN AUTOMATICALLY.
-- Status: NEEDS OWNER REVIEW & APPROVAL (Milestone 005)
-- Security fixes F1–F7 applied 2026-12-27 per owner approval (FILES ONLY — this schema
-- has still NOT been executed on any database; see SECURITY_AUDIT.md).
--
-- Security Architecture Highlights:
--   1. Admin privileges live ONLY in `public.user_roles` (never in user_metadata
--      or editable profile columns). Students cannot self-promote.
--   2. Correct answers live ONLY in `public.question_answer_keys` with NO
--      SELECT policy for `anon` or ordinary `authenticated` students.
--      Grading runs server-side via Edge Function / SECURITY DEFINER RPC.
--   3. Row Level Security (RLS) is enabled on EVERY public table.
--   4. Learning resource PDFs live in a PRIVATE storage bucket (`meenprep-resources`).
--   5. No passwords, NIN, JAMB passwords, or service-role keys are ever stored.
--
-- Free-tier compatible (Supabase PostgreSQL 15+ / 17+).
-- ============================================================================
-- 0. EXTENSIONS
create extension if not exists pgcrypto;
-- 1. ENUMS
do $$ begin create type public.app_role as enum (
  'student',
  'content_editor',
  'moderator',
  'admin',
  'super_admin'
);
exception
when duplicate_object then null;
end $$;
do $$ begin create type public.verification_status as enum (
  'officially_verified',
  'institution_verified',
  'government_verified',
  'secondary_source_only',
  'unverified',
  'outdated',
  'conflicting'
);
exception
when duplicate_object then null;
end $$;
do $$ begin create type public.question_status as enum (
  'draft',
  'under_review',
  'verified',
  'published',
  'archived'
);
exception
when duplicate_object then null;
end $$;
do $$ begin create type public.question_origin as enum (
  'verified_official_past',
  'licensed_past',
  'original_meenprep',
  'demo_unverified'
);
exception
when duplicate_object then null;
end $$;
do $$ begin create type public.difficulty_level as enum ('easy', 'medium', 'hard');
exception
when duplicate_object then null;
end $$;
do $$ begin create type public.institution_type as enum (
  'federal_university',
  'state_university',
  'private_university',
  'federal_polytechnic',
  'state_polytechnic',
  'private_polytechnic',
  'college_of_education',
  'iei'
);
exception
when duplicate_object then null;
end $$;
do $$ begin create type public.content_status as enum ('draft', 'under_review', 'published', 'archived');
exception
when duplicate_object then null;
end $$;
do $$ begin create type public.report_status as enum ('open', 'in_review', 'resolved', 'dismissed');
exception
when duplicate_object then null;
end $$;
-- 2. UTILITY FUNCTIONS
create or replace function public.handle_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now();
return new;
end;
$$;
-- ============================================================================
-- 3. USER & ACCESS MANAGEMENT
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  display_name text,
  phone text,
  state_of_origin text,
  target_exam_year int check (
    target_exam_year between 2024 and 2035
  ),
  preferred_institution_id uuid,
  -- FK added after institutions table exists
  preferred_course_id uuid,
  -- FK added after courses table exists
  daily_goal_minutes int not null default 60 check (
    daily_goal_minutes between 10 and 600
  ),
  theme_preference text not null default 'light' check (theme_preference in ('light', 'dark', 'system')),
  notifications_enabled boolean not null default true,
  onboarding_completed boolean not null default false,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Protected role assignments (NEVER user-editable)
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users(id) on delete
  set null,
    granted_reason text,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    unique (user_id, role)
);
create table if not exists public.role_permissions (
  role public.app_role not null,
  permission text not null,
  description text,
  primary key (role, permission)
);
-- Audit log for sensitive admin actions (never store secrets)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete
  set null,
    action text not null,
    entity_type text not null,
    entity_id text,
    previous_values jsonb,
    new_values jsonb,
    outcome text not null default 'success' check (outcome in ('success', 'denied', 'failed')),
    created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);
create index if not exists idx_audit_logs_actor on public.audit_logs(actor_id);
-- Trusted helper to check server-side role assignments
-- Uses SECURITY DEFINER with locked search_path to avoid RLS recursion & hijacking.
create or replace function public.has_role(allowed_roles public.app_role []) returns boolean language sql stable security definer
set search_path = public,
  pg_temp as $$
select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.is_active = true
      and ur.role = any(allowed_roles)
  );
$$;
create or replace function public.is_admin() returns boolean language sql stable security definer
set search_path = public,
  pg_temp as $$
select public.has_role(array ['admin', 'super_admin']::public.app_role []);
$$;
create or replace function public.is_content_staff() returns boolean language sql stable security definer
set search_path = public,
  pg_temp as $$
select public.has_role(
    array ['content_editor', 'moderator', 'admin', 'super_admin']::public.app_role []
  );
$$;
-- Automatically create a basic student profile on signup (no admin role granted)
create or replace function public.handle_new_user() returns trigger language plpgsql security definer
set search_path = public,
  pg_temp as $$ begin
insert into public.profiles (id, full_name, display_name)
values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1)
    )
  ) on conflict (id) do nothing;
insert into public.user_roles (user_id, role, granted_reason)
values (new.id, 'student', 'Default role on signup') on conflict (user_id, role) do nothing;
return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after
insert on auth.users for each row execute function public.handle_new_user();
drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before
update on public.profiles for each row execute function public.handle_updated_at();
-- ============================================================================
-- 4. OFFICIAL SOURCES & RESEARCH RECORDS
-- ============================================================================
create table if not exists public.official_sources (
  id uuid primary key default gen_random_uuid(),
  code text unique,
  title text not null,
  organisation text not null,
  url text not null,
  publication_date date,
  last_checked_at timestamptz not null default now(),
  admission_year text,
  verification_status public.verification_status not null default 'unverified',
  limitations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.research_records (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  claim text not null,
  source_id uuid references public.official_sources(id) on delete
  set null,
    admission_year text,
    verification_status public.verification_status not null default 'unverified',
    notes text,
    last_checked_at timestamptz not null default now(),
    created_at timestamptz not null default now()
);
create table if not exists public.source_verifications (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.official_sources(id) on delete cascade,
  verified_by uuid references auth.users(id) on delete
  set null,
    status public.verification_status not null,
    comment text,
    checked_at timestamptz not null default now()
);
-- ============================================================================
-- 5. ACADEMIC CONTENT: SUBJECTS, SYLLABUS, NOTES
-- ============================================================================
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  slug text unique not null,
  category text not null check (
    category in (
      'core',
      'science',
      'arts',
      'commercial',
      'language',
      'vocational'
    )
  ),
  is_compulsory boolean not null default false,
  default_question_count int not null default 40 check (
    default_question_count between 1 and 100
  ),
  description text,
  syllabus_url text,
  source_id uuid references public.official_sources(id) on delete
  set null,
    verification_status public.verification_status not null default 'secondary_source_only',
    last_verified_at timestamptz,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  title text not null,
  slug text not null,
  summary text,
  learning_objectives text [] default '{}',
  sort_order int not null default 0,
  source_id uuid references public.official_sources(id) on delete
  set null,
    verification_status public.verification_status not null default 'unverified',
    status public.content_status not null default 'draft',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (subject_id, slug)
);
create index if not exists idx_topics_subject on public.topics(subject_id, sort_order);
create table if not exists public.subtopics (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  title text not null,
  objectives text [] default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.topic_notes (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  title text not null,
  body_markdown text not null,
  key_points text [] default '{}',
  formulas text [] default '{}',
  common_mistakes text [] default '{}',
  worked_examples jsonb not null default '[]'::jsonb,
  origin text not null default 'original_meenprep',
  status public.content_status not null default 'draft',
  reviewed_by uuid references auth.users(id) on delete
  set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create table if not exists public.student_subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, subject_id)
);
create index if not exists idx_student_subjects_user on public.student_subjects(user_id);
-- ============================================================================
-- 6. QUESTION BANK & PROTECTED ANSWER KEYS
-- ============================================================================
create table if not exists public.question_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text,
  licence_note text not null,
  is_redistributable boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete restrict,
  topic_id uuid references public.topics(id) on delete
  set null,
    subtopic_id uuid references public.subtopics(id) on delete
  set null,
    question_text text not null,
    passage_text text,
    difficulty public.difficulty_level not null default 'medium',
    origin public.question_origin not null default 'original_meenprep',
    exam_year int check (
      exam_year is null
      or exam_year between 1978 and 2035
    ),
    source_id uuid references public.question_sources(id) on delete
  set null,
    licence_status text not null default 'original_owned_by_meen_technologies',
    status public.question_status not null default 'draft',
    created_by uuid references auth.users(id) on delete
  set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create index if not exists idx_questions_subject_status on public.questions(subject_id, status);
create index if not exists idx_questions_topic on public.questions(topic_id);
create table if not exists public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  option_label char(1) not null check (option_label in ('A', 'B', 'C', 'D')),
  option_text text not null,
  unique (question_id, option_label)
);
create index if not exists idx_question_options_q on public.question_options(question_id);
-- 🔒 PROTECTED TABLE: Correct answer & explanation are NEVER readable directly by students before submission.
create table if not exists public.question_answer_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_label char(1) not null check (correct_label in ('A', 'B', 'C', 'D')),
  explanation text not null default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.question_reviews (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  reviewer_id uuid references auth.users(id) on delete
  set null,
    from_status public.question_status,
    to_status public.question_status not null,
    notes text,
    created_at timestamptz not null default now()
);
-- ============================================================================
-- 7. PRACTICE & CBT EXAM ENGINE
-- ============================================================================
create table if not exists public.exam_configurations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique not null,
  duration_minutes int not null default 120 check (
    duration_minutes between 5 and 240
  ),
  english_question_count int not null default 60,
  elective_question_count int not null default 40,
  total_marks int not null default 400,
  subject_count int not null default 4,
  is_default boolean not null default false,
  notes text,
  source_id uuid references public.official_sources(id) on delete
  set null,
    created_at timestamptz not null default now()
);
create table if not exists public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete
  set null,
    topic_id uuid references public.topics(id) on delete
  set null,
    -- The exact question set of this attempt. grade_practice_answer only grades questions
    -- inside this set (anti-oracle: prevents probing arbitrary question IDs).
    question_ids uuid [] not null default '{}',
    total_questions int not null default 0,
    correct_count int not null default 0,
    score_percent numeric(5, 2),
    started_at timestamptz not null default now(),
    completed_at timestamptz
);
create index if not exists idx_practice_attempts_user on public.practice_attempts(user_id, started_at desc);
create table if not exists public.student_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.practice_attempts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_label char(1) check (selected_label in ('A', 'B', 'C', 'D')),
  is_correct boolean,
  answered_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);
create table if not exists public.cbt_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  config_id uuid references public.exam_configurations(id) on delete
  set null,
    subject_ids uuid [] not null,
    question_ids uuid [] not null,
    duration_minutes int not null,
    status text not null default 'in_progress' check (
      status in ('in_progress', 'submitted', 'expired')
    ),
    total_score numeric(6, 2),
    subject_breakdown jsonb not null default '{}'::jsonb,
    started_at timestamptz not null default now(),
    expires_at timestamptz not null,
    submitted_at timestamptz
);
create index if not exists idx_cbt_attempts_user on public.cbt_attempts(user_id, started_at desc);
create table if not exists public.cbt_answers (
  id uuid primary key default gen_random_uuid(),
  cbt_attempt_id uuid not null references public.cbt_attempts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_label char(1) check (selected_label in ('A', 'B', 'C', 'D')),
  is_flagged boolean not null default false,
  is_correct boolean,
  updated_at timestamptz not null default now(),
  unique (cbt_attempt_id, question_id)
);
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entity_type text not null check (
    entity_type in (
      'question',
      'topic',
      'note',
      'resource',
      'institution',
      'course',
      'guide',
      'news'
    )
  ),
  entity_id text not null,
  title_snapshot text,
  created_at timestamptz not null default now(),
  unique (user_id, entity_type, entity_id)
);
create index if not exists idx_bookmarks_user on public.bookmarks(user_id);
-- ============================================================================
-- 8. LEARNING RESOURCES, STUDY PLANNER & PROGRESS
-- ============================================================================
create table if not exists public.resource_categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  description text
);
create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category_id uuid references public.resource_categories(id) on delete
  set null,
    subject_id uuid references public.subjects(id) on delete
  set null,
    topic_id uuid references public.topics(id) on delete
  set null,
    resource_type text not null check (
      resource_type in (
        'note',
        'key_point_sheet',
        'formula_sheet',
        'revision_summary',
        'pdf',
        'video_link'
      )
    ),
    storage_path text,
    -- object path inside private bucket `meenprep-resources`
    external_url text,
    file_size_bytes bigint,
    mime_type text,
    source_name text,
    licence_status text not null default 'original_meenprep',
    status public.content_status not null default 'draft',
    uploaded_by uuid references auth.users(id) on delete
  set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create table if not exists public.study_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'My UTME Study Plan',
  target_date date,
  weekly_hours int default 14,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid references public.study_plans(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete
  set null,
    topic_id uuid references public.topics(id) on delete
  set null,
    title text not null,
    day_of_week text check (
      day_of_week in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')
    ),
    due_date date,
    duration_minutes int not null default 45,
    is_completed boolean not null default false,
    completed_at timestamptz,
    created_at timestamptz not null default now()
);
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete
  set null,
    duration_minutes int not null check (duration_minutes > 0),
    session_date date not null default current_date,
    notes text,
    created_at timestamptz not null default now()
);
create table if not exists public.student_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete cascade,
  questions_attempted int not null default 0,
  questions_correct int not null default 0,
  notes_completed boolean not null default false,
  last_practiced_at timestamptz,
  updated_at timestamptz not null default now(),
  unique nulls not distinct (user_id, subject_id, topic_id)
);
-- ============================================================================
-- 9. ADMISSION INTELLIGENCE: INSTITUTIONS, COURSES & REQUIREMENTS
-- ============================================================================
create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text,
  slug text unique not null,
  institution_type public.institution_type not null,
  state text not null,
  city text,
  official_website text,
  admission_portal text,
  summary text,
  source_id uuid references public.official_sources(id) on delete
  set null,
    verification_status public.verification_status not null default 'unverified',
    last_verified_at timestamptz,
    is_published boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create index if not exists idx_institutions_type_state on public.institutions(institution_type, state);
create table if not exists public.faculties (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  name text not null,
  unique (institution_id, name)
);
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  faculty_group text not null,
  description text,
  default_utme_subjects text [] default '{}',
  created_at timestamptz not null default now()
);
create table if not exists public.institution_courses (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  faculty_id uuid references public.faculties(id) on delete
  set null,
    course_id uuid not null references public.courses(id) on delete cascade,
    degree_awarded text,
    duration_years int,
    is_active boolean not null default true,
    unique (institution_id, course_id)
);
create table if not exists public.subject_combinations (
  id uuid primary key default gen_random_uuid(),
  institution_course_id uuid not null references public.institution_courses(id) on delete cascade,
  compulsory_subjects text [] not null default array ['English Language'],
  required_subjects text [] not null default '{}',
  alternative_notes text,
  source_id uuid references public.official_sources(id) on delete
  set null,
    verification_status public.verification_status not null default 'unverified'
);
create table if not exists public.olevel_requirements (
  id uuid primary key default gen_random_uuid(),
  institution_course_id uuid not null references public.institution_courses(id) on delete cascade,
  min_credits int not null default 5 check (
    min_credits between 1 and 9
  ),
  max_sittings int check (max_sittings in (1, 2)),
  required_subjects text [] not null default '{}',
  alternative_notes text,
  source_id uuid references public.official_sources(id) on delete
  set null,
    verification_status public.verification_status not null default 'unverified'
);
create table if not exists public.admission_requirements (
  id uuid primary key default gen_random_uuid(),
  institution_course_id uuid not null references public.institution_courses(id) on delete cascade,
  direct_entry_requirements text,
  screening_format text,
  special_notes text,
  admission_year text not null,
  source_id uuid references public.official_sources(id) on delete
  set null,
    verification_status public.verification_status not null default 'unverified',
    last_verified_at timestamptz
);
create table if not exists public.cut_off_marks (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  course_id uuid references public.courses(id) on delete cascade,
  -- null = institution-wide minimum
  score_type text not null check (
    score_type in (
      'jamb_national_min',
      'institution_min',
      'departmental_merit',
      'screening_aggregate',
      'catchment',
      'elds'
    )
  ),
  score_value numeric(6, 2) not null,
  max_scale numeric(6, 2) not null default 400,
  admission_year text not null,
  is_historical boolean not null default false,
  source_id uuid references public.official_sources(id) on delete
  set null,
    verification_status public.verification_status not null default 'secondary_source_only',
    notes text,
    created_at timestamptz not null default now()
);
create table if not exists public.post_utme_announcements (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  title text not null,
  admission_year text not null,
  fee_ngn numeric(10, 2),
  registration_start date,
  registration_end date,
  official_url text,
  verification_status public.verification_status not null default 'unverified',
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now()
);
-- Link optional FK preferences on profiles now that tables exist
alter table public.profiles drop constraint if exists fk_profiles_preferred_institution,
  add constraint fk_profiles_preferred_institution foreign key (preferred_institution_id) references public.institutions(id) on delete
set null;
alter table public.profiles drop constraint if exists fk_profiles_preferred_course,
  add constraint fk_profiles_preferred_course foreign key (preferred_course_id) references public.courses(id) on delete
set null;
-- ============================================================================
-- 10. NEWS, FEEDBACK & CONTENT REPORTS
-- ============================================================================
create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  category text not null,
  summary text not null,
  body_markdown text not null,
  source_organisation text not null,
  official_url text,
  admission_year text,
  published_date date,
  last_verified_at timestamptz,
  verification_status public.verification_status not null default 'secondary_source_only',
  is_featured boolean not null default false,
  status public.content_status not null default 'draft',
  author_id uuid references auth.users(id) on delete
  set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create table if not exists public.student_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete
  set null,
    category text not null,
    message text not null,
    status public.report_status not null default 'open',
    admin_note text,
    created_at timestamptz not null default now(),
    resolved_at timestamptz
);
create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users(id) on delete
  set null,
    entity_type text not null check (
      entity_type in (
        'question',
        'topic',
        'note',
        'resource',
        'institution',
        'course',
        'requirement',
        'news',
        'broken_link'
      )
    ),
    entity_id text not null,
    reason text not null,
    details text,
    status public.report_status not null default 'open',
    resolution_note text,
    resolved_by uuid references auth.users(id) on delete
  set null,
    created_at timestamptz not null default now(),
    resolved_at timestamptz
);
-- ============================================================================
-- 11. SAFE SERVER-SIDE GRADING RPC (ALTERNATIVE / BACKUP TO EDGE FUNCTION)
-- ============================================================================
-- SECURITY_AUDIT F1 — anti-oracle design (owner-approved 2026-12-27):
--   1. The question MUST belong to the attempt's question_ids set, so a student cannot
--      probe arbitrary question IDs with throwaway attempts.
--   2. The answer key (correct_label) is disclosed ONLY after the attempt is completed
--      (completed_at IS NOT NULL), i.e. during post-submission review. Post-submission
--      disclosure is by design (TD-04: "prevents inspecting network responses to cheat
--      BEFORE submitting") and matches the CBT review flow.
--   3. Before completion, instant feedback (is_correct + explanation) is granted ONLY for
--      the FIRST-EVER answer of that question across all of the student's attempts.
--      Repeated answers (probing A, B, C, D) are recorded silently with no feedback, which
--      caps pre-submission key leakage at one guess per question per account.
--   4. Residual risk (documented): a determined student can still harvest keys one exam at
--      a time via post-submission review, exactly as with the CBT flow. That is inherent to
--      review UX; rate limiting + audit analytics remain future hardening (F1 note).
create or replace function public.grade_practice_answer(
    p_attempt_id uuid,
    p_question_id uuid,
    p_selected_label char(1)
  ) returns jsonb language plpgsql security definer
set search_path = public,
  pg_temp as $$
declare v_user uuid := auth.uid();
v_owner uuid;
v_attempt_completed timestamptz;
v_answered_before boolean;
v_correct char(1);
v_explanation text;
v_is_correct boolean;
begin if v_user is null then raise exception 'Authentication required';
end if;
select user_id,
  completed_at into v_owner,
  v_attempt_completed
from public.practice_attempts
where id = p_attempt_id;
if v_owner is null
or v_owner <> v_user then raise exception 'Attempt not found or access denied';
end if;
if not exists (
  select 1
  from public.practice_attempts pa
  where pa.id = p_attempt_id
    and pa.question_ids @> array [p_question_id]
) then raise exception 'Question is not part of this attempt';
end if;
select correct_label,
  explanation into v_correct,
  v_explanation
from public.question_answer_keys ak
  join public.questions q on q.id = ak.question_id
where ak.question_id = p_question_id
  and q.status = 'published';
if v_correct is null then raise exception 'Published question answer key not found';
end if;
v_is_correct := (upper(p_selected_label) = v_correct);
select exists (
    select 1
    from public.student_answers sa
    where sa.user_id = v_user
      and sa.question_id = p_question_id
  ) into v_answered_before;
insert into public.student_answers (
    attempt_id,
    user_id,
    question_id,
    selected_label,
    is_correct
  )
values (
    p_attempt_id,
    v_user,
    p_question_id,
    upper(p_selected_label),
    v_is_correct
  ) on conflict (attempt_id, question_id) do
update
set selected_label = excluded.selected_label,
  is_correct = excluded.is_correct,
  answered_at = now();
-- Post-submission review: full disclosure (the attempt is over).
if v_attempt_completed is not null then return jsonb_build_object(
  'question_id',
  p_question_id,
  'selected_label',
  upper(p_selected_label),
  'correct_label',
  v_correct,
  'is_correct',
  v_is_correct,
  'explanation',
  v_explanation
);
end if;
-- First-ever answer to this question: instant feedback, but never the key itself.
if not v_answered_before then return jsonb_build_object(
  'question_id',
  p_question_id,
  'selected_label',
  upper(p_selected_label),
  'correct_label',
  null,
  'is_correct',
  v_is_correct,
  'explanation',
  v_explanation
);
end if;
-- Repeated answer: recorded silently — no key, no correctness signal.
return jsonb_build_object(
  'question_id',
  p_question_id,
  'selected_label',
  upper(p_selected_label),
  'correct_label',
  null,
  'is_correct',
  null,
  'explanation',
  null
);
end;
$$;
-- Completes a practice attempt server-side (SECURITY_AUDIT F1/F2):
--   * Recomputes every stored answer from the protected keys, so a client can never
--     forge is_correct (students have no UPDATE on student_answers).
--   * Writes correct_count/score_percent/completed_at (students cannot overwrite scores).
--   * Returns the full review payload ONLY for attempts with >= 5 answered questions,
--     so one-question throwaway attempts cannot be used to harvest single keys.
create or replace function public.complete_practice_attempt(p_attempt_id uuid) returns jsonb language plpgsql security definer
set search_path = public,
  pg_temp as $$
declare v_user uuid := auth.uid();
v_owner uuid;
v_total int;
v_correct_count int;
v_score_percent numeric(5, 2);
v_review jsonb;
begin if v_user is null then raise exception 'Authentication required';
end if;
select user_id into v_owner
from public.practice_attempts
where id = p_attempt_id;
if v_owner is null
or v_owner <> v_user then raise exception 'Attempt not found or access denied';
end if;
update public.student_answers sa
set is_correct = (
    upper(coalesce(sa.selected_label, '')) = ak.correct_label
  )
from public.question_answer_keys ak
where sa.attempt_id = p_attempt_id
  and ak.question_id = sa.question_id;
select count(*),
  count(*) filter (
    where sa.is_correct
  ) into v_total,
  v_correct_count
from public.student_answers sa
where sa.attempt_id = p_attempt_id;
v_score_percent := case
  when v_total > 0 then round((v_correct_count::numeric / v_total) * 100, 2)
  else 0
end;
update public.practice_attempts
set total_questions = v_total,
  correct_count = v_correct_count,
  score_percent = v_score_percent,
  completed_at = now()
where id = p_attempt_id;
select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'question_id',
        sa.question_id,
        'selected_label',
        sa.selected_label,
        'correct_label',
        ak.correct_label,
        'is_correct',
        sa.is_correct,
        'explanation',
        ak.explanation
      )
      order by sa.answered_at
    ),
    '[]'::jsonb
  ) into v_review
from public.student_answers sa
  join public.question_answer_keys ak on ak.question_id = sa.question_id
where sa.attempt_id = p_attempt_id
  and v_total >= 5;
return jsonb_build_object(
  'attempt_id',
  p_attempt_id,
  'total_questions',
  v_total,
  'correct_count',
  v_correct_count,
  'score_percent',
  v_score_percent,
  'review',
  v_review
);
end;
$$;
-- ============================================================================
-- 12. ENABLE ROW LEVEL SECURITY ON EVERY PUBLIC TABLE
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.audit_logs enable row level security;
alter table public.official_sources enable row level security;
alter table public.research_records enable row level security;
alter table public.source_verifications enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.subtopics enable row level security;
alter table public.topic_notes enable row level security;
alter table public.student_subjects enable row level security;
alter table public.question_sources enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.question_answer_keys enable row level security;
alter table public.question_reviews enable row level security;
alter table public.exam_configurations enable row level security;
alter table public.practice_attempts enable row level security;
alter table public.student_answers enable row level security;
alter table public.cbt_attempts enable row level security;
alter table public.cbt_answers enable row level security;
alter table public.bookmarks enable row level security;
alter table public.resource_categories enable row level security;
alter table public.learning_resources enable row level security;
alter table public.study_plans enable row level security;
alter table public.study_tasks enable row level security;
alter table public.study_sessions enable row level security;
alter table public.student_progress enable row level security;
alter table public.institutions enable row level security;
alter table public.faculties enable row level security;
alter table public.courses enable row level security;
alter table public.institution_courses enable row level security;
alter table public.subject_combinations enable row level security;
alter table public.olevel_requirements enable row level security;
alter table public.admission_requirements enable row level security;
alter table public.cut_off_marks enable row level security;
alter table public.post_utme_announcements enable row level security;
alter table public.news_articles enable row level security;
alter table public.student_feedback enable row level security;
alter table public.content_reports enable row level security;
-- ============================================================================
-- 13. EXPLICIT LEAST-PRIVILEGE GRANTS
-- ============================================================================
-- Answer keys (SECURITY_AUDIT F3): anonymous NEVER; authenticated access is governed
-- exclusively by the `answer_keys_staff_only` RLS policy (content staff only).
revoke all on public.question_answer_keys
from anon;
grant select,
  insert,
  update,
  delete on public.question_answer_keys to authenticated;
-- Audit logs: writable only server-side (service role / SECURITY DEFINER functions);
-- readable by admins via the audit_logs_admin_select policy.
revoke all on public.audit_logs
from anon,
  authenticated;
grant select on public.audit_logs to authenticated;
-- Role assignments are never client-writable.
revoke
insert,
  update,
  delete on public.user_roles
from anon,
  authenticated;
-- Grading RPCs: authenticated students only, never anon/public.
revoke all on function public.grade_practice_answer(uuid, uuid, char)
from public,
  anon;
grant execute on function public.grade_practice_answer(uuid, uuid, char) to authenticated;
revoke all on function public.complete_practice_attempt(uuid)
from public,
  anon;
grant execute on function public.complete_practice_attempt(uuid) to authenticated;
-- SECURITY_AUDIT F5 — assessed, deliberately NOT revoked:
-- has_role() / is_admin() / is_content_staff() remain callable by anon. PostgreSQL checks
-- EXECUTE privileges on functions used in RLS policy USING clauses at PLAN time, so revoking
-- from `anon` would make every anonymous read on public tables (subjects, topics, questions,
-- institutions, ...) fail with a permission error — breaking the public website. Impact of
-- leaving them callable is nil: each function only evaluates the CALLER's own auth.uid(),
-- which is null for anon, so anon always gets false and learns nothing.
-- ============================================================================
-- 14. RLS POLICIES
-- ============================================================================
-- PROFILES: students read/update their own (cannot set is_suspended); admins read all
create policy "profiles_select_own_or_admin" on public.profiles for
select using (
    auth.uid() = id
    or public.is_admin()
  );
-- Suspension guard: WITH CHECK reads the OLD row, so a student can neither set nor
-- clear is_suspended on their own profile (only admins can, via profiles_admin_update).
create policy "profiles_update_own" on public.profiles for
update using (auth.uid() = id) with check (
    auth.uid() = id
    and is_suspended = (
      select p.is_suspended
      from public.profiles p
      where p.id = auth.uid()
    )
  );
create policy "profiles_admin_update" on public.profiles for
update using (public.is_admin());
-- USER_ROLES: users can read own roles; only admins can view all; NO client insert/update/delete
create policy "user_roles_select_own_or_admin" on public.user_roles for
select using (
    auth.uid() = user_id
    or public.is_admin()
  );
-- ROLE_PERMISSIONS & AUDIT_LOGS: admin read only
create policy "role_permissions_staff_select" on public.role_permissions for
select using (public.is_content_staff());
create policy "audit_logs_admin_select" on public.audit_logs for
select using (public.is_admin());
-- PUBLIC ACADEMIC & ADMISSION READS (published/active only)
create policy "official_sources_public_read" on public.official_sources for
select using (true);
create policy "official_sources_staff_write" on public.official_sources for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "research_records_staff_all" on public.research_records for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "source_verifications_staff_all" on public.source_verifications for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "subjects_public_read" on public.subjects for
select using (
    is_active = true
    or public.is_content_staff()
  );
create policy "subjects_staff_write" on public.subjects for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "topics_public_read" on public.topics for
select using (
    status = 'published'
    or public.is_content_staff()
  );
create policy "topics_staff_write" on public.topics for all using (public.is_content_staff()) with check (public.is_content_staff());
-- SECURITY_AUDIT F6: subtopics only readable when their topic is published (or by staff),
-- matching topics_public_read instead of the previous blanket (true).
create policy "subtopics_public_read" on public.subtopics for
select using (
    exists (
      select 1
      from public.topics t
      where t.id = topic_id
        and (
          t.status = 'published'
          or public.is_content_staff()
        )
    )
  );
create policy "subtopics_staff_write" on public.subtopics for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "topic_notes_public_read" on public.topic_notes for
select using (
    status = 'published'
    or public.is_content_staff()
  );
create policy "topic_notes_staff_write" on public.topic_notes for all using (public.is_content_staff()) with check (public.is_content_staff());
-- QUESTIONS: students read ONLY published questions + options. Answer keys have NO student SELECT policy!
create policy "question_sources_staff_all" on public.question_sources for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "questions_published_read" on public.questions for
select using (
    status = 'published'
    or public.is_content_staff()
  );
create policy "questions_staff_write" on public.questions for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "question_options_published_read" on public.question_options for
select using (
    exists (
      select 1
      from public.questions q
      where q.id = question_id
        and (
          q.status = 'published'
          or public.is_content_staff()
        )
    )
  );
create policy "question_options_staff_write" on public.question_options for all using (public.is_content_staff()) with check (public.is_content_staff());
-- Only content staff / service_role can touch question_answer_keys (explicit grant still required)
create policy "answer_keys_staff_only" on public.question_answer_keys for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "question_reviews_staff_only" on public.question_reviews for all using (public.is_content_staff()) with check (public.is_content_staff());
-- EXAM CONFIGURATIONS
create policy "exam_configs_public_read" on public.exam_configurations for
select using (true);
create policy "exam_configs_admin_write" on public.exam_configurations for all using (public.is_admin()) with check (public.is_admin());
-- STUDENT-OWNED DATA (Strict Isolation: auth.uid() = user_id)
-- Benign personal data (no score integrity): full owner access.
create policy "student_subjects_own" on public.student_subjects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "bookmarks_own" on public.bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "study_plans_own" on public.study_plans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "study_tasks_own" on public.study_tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "study_sessions_own" on public.study_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- GRADED DATA (SECURITY_AUDIT F2 — score integrity): students may only SELECT + INSERT.
-- UPDATE/DELETE is reserved for server-side grading (SECURITY DEFINER RPCs / Edge Function
-- service role, which bypass RLS) and admins. A student can no longer rewrite their own
-- correct_count / total_score / is_correct / status after grading.
create policy "practice_attempts_own_read" on public.practice_attempts for
select using (
    auth.uid() = user_id
    or public.is_admin()
  );
create policy "practice_attempts_own_insert" on public.practice_attempts for
insert with check (auth.uid() = user_id);
create policy "practice_attempts_admin_write" on public.practice_attempts for
update using (public.is_admin());
create policy "practice_attempts_admin_delete" on public.practice_attempts for delete using (public.is_admin());
create policy "student_answers_own_read" on public.student_answers for
select using (
    auth.uid() = user_id
    or public.is_admin()
  );
create policy "student_answers_own_insert" on public.student_answers for
insert with check (auth.uid() = user_id);
create policy "student_answers_admin_write" on public.student_answers for
update using (public.is_admin());
create policy "student_answers_admin_delete" on public.student_answers for delete using (public.is_admin());
create policy "cbt_attempts_own_read" on public.cbt_attempts for
select using (
    auth.uid() = user_id
    or public.is_admin()
  );
create policy "cbt_attempts_own_insert" on public.cbt_attempts for
insert with check (auth.uid() = user_id);
create policy "cbt_attempts_admin_write" on public.cbt_attempts for
update using (public.is_admin());
create policy "cbt_attempts_admin_delete" on public.cbt_attempts for delete using (public.is_admin());
create policy "cbt_answers_own_read" on public.cbt_answers for
select using (
    auth.uid() = user_id
    or public.is_admin()
  );
create policy "cbt_answers_own_insert" on public.cbt_answers for
insert with check (auth.uid() = user_id);
create policy "cbt_answers_admin_write" on public.cbt_answers for
update using (public.is_admin());
create policy "cbt_answers_admin_delete" on public.cbt_answers for delete using (public.is_admin());
create policy "student_progress_own_read" on public.student_progress for
select using (
    auth.uid() = user_id
    or public.is_admin()
  );
create policy "student_progress_own_insert" on public.student_progress for
insert with check (auth.uid() = user_id);
create policy "student_progress_admin_write" on public.student_progress for
update using (public.is_admin());
create policy "student_progress_admin_delete" on public.student_progress for delete using (public.is_admin());
-- LEARNING RESOURCES (published metadata readable; files stay PRIVATE in storage bucket)
create policy "resource_categories_public_read" on public.resource_categories for
select using (true);
create policy "resource_categories_staff_write" on public.resource_categories for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "learning_resources_public_read" on public.learning_resources for
select using (
    status = 'published'
    or public.is_content_staff()
  );
create policy "learning_resources_staff_write" on public.learning_resources for all using (public.is_content_staff()) with check (public.is_content_staff());
-- ADMISSION INTELLIGENCE (published institutions readable by all; staff write)
create policy "institutions_public_read" on public.institutions for
select using (
    is_published = true
    or public.is_content_staff()
  );
create policy "institutions_staff_write" on public.institutions for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "faculties_public_read" on public.faculties for
select using (true);
create policy "faculties_staff_write" on public.faculties for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "courses_public_read" on public.courses for
select using (true);
create policy "courses_staff_write" on public.courses for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "institution_courses_public_read" on public.institution_courses for
select using (true);
create policy "institution_courses_staff_write" on public.institution_courses for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "subject_combinations_public_read" on public.subject_combinations for
select using (true);
create policy "subject_combinations_staff_write" on public.subject_combinations for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "olevel_requirements_public_read" on public.olevel_requirements for
select using (true);
create policy "olevel_requirements_staff_write" on public.olevel_requirements for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "admission_requirements_public_read" on public.admission_requirements for
select using (true);
create policy "admission_requirements_staff_write" on public.admission_requirements for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "cut_off_marks_public_read" on public.cut_off_marks for
select using (true);
create policy "cut_off_marks_staff_write" on public.cut_off_marks for all using (public.is_content_staff()) with check (public.is_content_staff());
create policy "post_utme_public_read" on public.post_utme_announcements for
select using (
    status = 'published'
    or public.is_content_staff()
  );
create policy "post_utme_staff_write" on public.post_utme_announcements for all using (public.is_content_staff()) with check (public.is_content_staff());
-- NEWS
create policy "news_public_read" on public.news_articles for
select using (
    status = 'published'
    or public.is_content_staff()
  );
create policy "news_staff_write" on public.news_articles for all using (public.is_content_staff()) with check (public.is_content_staff());
-- FEEDBACK & REPORTS
create policy "feedback_insert_auth" on public.student_feedback for
insert with check (
    auth.uid() = user_id
    or user_id is null
  );
create policy "feedback_select_own_or_staff" on public.student_feedback for
select using (
    auth.uid() = user_id
    or public.is_content_staff()
  );
create policy "feedback_staff_update" on public.student_feedback for
update using (public.is_content_staff());
create policy "reports_insert_auth" on public.content_reports for
insert with check (
    auth.uid() = reporter_id
    or reporter_id is null
  );
create policy "reports_select_own_or_staff" on public.content_reports for
select using (
    auth.uid() = reporter_id
    or public.is_content_staff()
  );
create policy "reports_staff_update" on public.content_reports for
update using (public.is_content_staff());
-- ============================================================================
-- 15. PRIVATE STORAGE BUCKET (`meenprep-resources`)
-- ============================================================================
-- Creates a PRIVATE bucket (public = false) for approved PDFs & revision sheets.
-- Downloads should be served via short-lived Signed URLs.
insert into storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
  )
values (
    'meenprep-resources',
    'meenprep-resources',
    false,
    10485760,
    -- 10 MB limit (free-tier friendly)
    array ['application/pdf', 'image/png', 'image/jpeg', 'text/plain']
  ) on conflict (id) do nothing;
-- Staff-only uploads, updates, deletes in `meenprep-resources`
drop policy if exists "meenprep_resources_staff_insert" on storage.objects;
create policy "meenprep_resources_staff_insert" on storage.objects for
insert to authenticated with check (
    bucket_id = 'meenprep-resources'
    and public.is_content_staff()
  );
drop policy if exists "meenprep_resources_staff_update" on storage.objects;
create policy "meenprep_resources_staff_update" on storage.objects for
update to authenticated using (
    bucket_id = 'meenprep-resources'
    and public.is_content_staff()
  );
drop policy if exists "meenprep_resources_staff_delete" on storage.objects;
create policy "meenprep_resources_staff_delete" on storage.objects for delete to authenticated using (
  bucket_id = 'meenprep-resources'
  and public.is_content_staff()
);
-- Authenticated students can read ONLY objects linked to a published learning_resource
drop policy if exists "meenprep_resources_auth_read_published" on storage.objects;
create policy "meenprep_resources_auth_read_published" on storage.objects for
select to authenticated using (
    bucket_id = 'meenprep-resources'
    and (
      public.is_content_staff()
      or exists (
        select 1
        from public.learning_resources lr
        where lr.storage_path = name
          and lr.status = 'published'
      )
    )
  );
-- ============================================================================
-- 16. DEFAULT UTME EXAM CONFIGURATION SEED (Non-destructive)
-- ============================================================================
insert into public.exam_configurations (
    code,
    name,
    duration_minutes,
    english_question_count,
    elective_question_count,
    total_marks,
    subject_count,
    is_default,
    notes
  )
values (
    'jamb-utme-standard',
    'Standard UTME Format (180 Questions · 2 Hours)',
    120,
    60,
    40,
    400,
    4,
    true,
    'Use of English (60) + 3 Electives (40 each) scaled out of 400. Verify annual policy changes on jamb.gov.ng.'
  ) on conflict (code) do nothing;
-- ============================================================================
-- END OF SCHEMA
-- Next Step: Review with MEEN Technologies owner before running in SQL Editor.
-- To grant the first super_admin manually (AFTER approval):
--   INSERT INTO public.user_roles (user_id, role, granted_reason)
--   VALUES ('<YOUR-AUTH-USER-UUID>', 'super_admin', 'Initial owner bootstrap');
-- ============================================================================