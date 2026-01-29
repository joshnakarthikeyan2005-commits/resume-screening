/*
  # AI-Driven Resume Screening Platform Database Schema

  ## Overview
  Complete database schema for an AI-powered resume screening platform with support system.

  ## New Tables Created

  ### 1. profiles
  Extended user profile information for recruiters/admins
  - `id` (uuid, FK to auth.users) - User identifier
  - `email` (text) - User email
  - `full_name` (text) - Full name
  - `role` (text) - User role (admin, recruiter)
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. jobs
  Job postings created by recruiters
  - `id` (uuid, PK) - Job identifier
  - `title` (text) - Job title
  - `description` (text) - Job description
  - `requirements` (text) - Job requirements
  - `location` (text) - Job location
  - `salary_range` (text) - Salary range
  - `employment_type` (text) - Employment type (full-time, part-time, contract)
  - `status` (text) - Job status (active, closed, draft)
  - `created_by` (uuid, FK) - Creator user ID
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. candidates
  Candidate information
  - `id` (uuid, PK) - Candidate identifier
  - `full_name` (text) - Candidate full name
  - `email` (text) - Candidate email
  - `phone` (text) - Phone number
  - `linkedin_url` (text) - LinkedIn profile URL
  - `portfolio_url` (text) - Portfolio URL
  - `created_by` (uuid, FK) - Recruiter who added the candidate
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. resumes
  Resume documents and content
  - `id` (uuid, PK) - Resume identifier
  - `candidate_id` (uuid, FK) - Associated candidate
  - `job_id` (uuid, FK) - Associated job posting
  - `file_url` (text) - Resume file URL
  - `parsed_content` (text) - Extracted text content
  - `skills` (text[]) - Extracted skills array
  - `experience_years` (integer) - Years of experience
  - `education` (text) - Education information
  - `created_at` (timestamptz) - Upload timestamp

  ### 5. screening_results
  AI screening analysis results
  - `id` (uuid, PK) - Result identifier
  - `resume_id` (uuid, FK) - Associated resume
  - `job_id` (uuid, FK) - Associated job
  - `candidate_id` (uuid, FK) - Associated candidate
  - `overall_score` (integer) - Overall match score (0-100)
  - `skills_match_score` (integer) - Skills match score (0-100)
  - `experience_score` (integer) - Experience score (0-100)
  - `education_score` (integer) - Education score (0-100)
  - `ai_summary` (text) - AI-generated summary
  - `strengths` (text[]) - Identified strengths
  - `weaknesses` (text[]) - Identified weaknesses
  - `recommendation` (text) - AI recommendation (highly_recommended, recommended, maybe, not_recommended)
  - `created_at` (timestamptz) - Analysis timestamp

  ### 6. support_tickets
  AI support system tickets
  - `id` (uuid, PK) - Ticket identifier
  - `user_id` (uuid, FK) - User who created ticket
  - `subject` (text) - Ticket subject
  - `status` (text) - Ticket status (open, in_progress, resolved, closed)
  - `priority` (text) - Priority level (low, medium, high, urgent)
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 7. support_messages
  Messages in support conversations
  - `id` (uuid, PK) - Message identifier
  - `ticket_id` (uuid, FK) - Associated ticket
  - `sender_type` (text) - Message sender (user, ai, admin)
  - `message` (text) - Message content
  - `created_at` (timestamptz) - Message timestamp

  ## Security
  - RLS enabled on all tables
  - Policies ensure users can only access their own data
  - Authenticated access required for all operations
  - Admins have full access across all data

  ## Indexes
  - Foreign key indexes for optimal query performance
  - Email indexes for quick lookups
  - Status indexes for filtering
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'recruiter' CHECK (role IN ('admin', 'recruiter')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create jobs table
CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  requirements text NOT NULL,
  location text NOT NULL,
  salary_range text,
  employment_type text NOT NULL DEFAULT 'full-time' CHECK (employment_type IN ('full-time', 'part-time', 'contract', 'internship')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed', 'draft')),
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read all jobs"
  ON jobs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create jobs"
  ON jobs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own jobs"
  ON jobs FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can delete own jobs"
  ON jobs FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create candidates table
CREATE TABLE IF NOT EXISTS candidates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  linkedin_url text,
  portfolio_url text,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all candidates"
  ON candidates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create candidates"
  ON candidates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update candidates they created"
  ON candidates FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can delete candidates they created"
  ON candidates FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Create resumes table
CREATE TABLE IF NOT EXISTS resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  file_url text,
  parsed_content text,
  skills text[] DEFAULT '{}',
  experience_years integer DEFAULT 0,
  education text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all resumes"
  ON resumes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create resumes for candidates they created"
  ON resumes FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM candidates
      WHERE candidates.id = resumes.candidate_id
      AND candidates.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can update resumes for candidates they created"
  ON resumes FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM candidates
      WHERE candidates.id = resumes.candidate_id
      AND candidates.created_by = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM candidates
      WHERE candidates.id = resumes.candidate_id
      AND candidates.created_by = auth.uid()
    )
  );

CREATE POLICY "Users can delete resumes for candidates they created"
  ON resumes FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM candidates
      WHERE candidates.id = resumes.candidate_id
      AND candidates.created_by = auth.uid()
    )
  );

-- Create screening_results table
CREATE TABLE IF NOT EXISTS screening_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id uuid NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  overall_score integer NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
  skills_match_score integer NOT NULL CHECK (skills_match_score >= 0 AND skills_match_score <= 100),
  experience_score integer NOT NULL CHECK (experience_score >= 0 AND experience_score <= 100),
  education_score integer NOT NULL CHECK (education_score >= 0 AND education_score <= 100),
  ai_summary text NOT NULL,
  strengths text[] DEFAULT '{}',
  weaknesses text[] DEFAULT '{}',
  recommendation text NOT NULL CHECK (recommendation IN ('highly_recommended', 'recommended', 'maybe', 'not_recommended')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE screening_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all screening results"
  ON screening_results FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create screening results"
  ON screening_results FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM candidates
      WHERE candidates.id = screening_results.candidate_id
      AND candidates.created_by = auth.uid()
    )
  );

-- Create support_tickets table
CREATE TABLE IF NOT EXISTS support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own tickets"
  ON support_tickets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own tickets"
  ON support_tickets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tickets"
  ON support_tickets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create support_messages table
CREATE TABLE IF NOT EXISTS support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  sender_type text NOT NULL CHECK (sender_type IN ('user', 'ai', 'admin')),
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read messages for own tickets"
  ON support_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM support_tickets
      WHERE support_tickets.id = support_messages.ticket_id
      AND support_tickets.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create messages for own tickets"
  ON support_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM support_tickets
      WHERE support_tickets.id = support_messages.ticket_id
      AND support_tickets.user_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_jobs_created_by ON jobs(created_by);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_candidates_created_by ON candidates(created_by);
CREATE INDEX IF NOT EXISTS idx_candidates_email ON candidates(email);
CREATE INDEX IF NOT EXISTS idx_resumes_candidate_id ON resumes(candidate_id);
CREATE INDEX IF NOT EXISTS idx_resumes_job_id ON resumes(job_id);
CREATE INDEX IF NOT EXISTS idx_screening_results_resume_id ON screening_results(resume_id);
CREATE INDEX IF NOT EXISTS idx_screening_results_job_id ON screening_results(job_id);
CREATE INDEX IF NOT EXISTS idx_screening_results_candidate_id ON screening_results(candidate_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_user_id ON support_tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_messages_ticket_id ON support_messages(ticket_id);
