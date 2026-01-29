import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: 'admin' | 'recruiter';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role?: 'admin' | 'recruiter';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: 'admin' | 'recruiter';
          created_at?: string;
          updated_at?: string;
        };
      };
      jobs: {
        Row: {
          id: string;
          title: string;
          description: string;
          requirements: string;
          location: string;
          salary_range: string | null;
          employment_type: 'full-time' | 'part-time' | 'contract' | 'internship';
          status: 'active' | 'closed' | 'draft';
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          requirements: string;
          location: string;
          salary_range?: string | null;
          employment_type?: 'full-time' | 'part-time' | 'contract' | 'internship';
          status?: 'active' | 'closed' | 'draft';
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          requirements?: string;
          location?: string;
          salary_range?: string | null;
          employment_type?: 'full-time' | 'part-time' | 'contract' | 'internship';
          status?: 'active' | 'closed' | 'draft';
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      candidates: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          linkedin_url: string | null;
          portfolio_url: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
      };
      resumes: {
        Row: {
          id: string;
          candidate_id: string;
          job_id: string;
          file_url: string | null;
          parsed_content: string | null;
          skills: string[];
          experience_years: number;
          education: string | null;
          created_at: string;
        };
      };
      screening_results: {
        Row: {
          id: string;
          resume_id: string;
          job_id: string;
          candidate_id: string;
          overall_score: number;
          skills_match_score: number;
          experience_score: number;
          education_score: number;
          ai_summary: string;
          strengths: string[];
          weaknesses: string[];
          recommendation: 'highly_recommended' | 'recommended' | 'maybe' | 'not_recommended';
          created_at: string;
        };
      };
      support_tickets: {
        Row: {
          id: string;
          user_id: string;
          subject: string;
          status: 'open' | 'in_progress' | 'resolved' | 'closed';
          priority: 'low' | 'medium' | 'high' | 'urgent';
          created_at: string;
          updated_at: string;
        };
      };
      support_messages: {
        Row: {
          id: string;
          ticket_id: string;
          sender_type: 'user' | 'ai' | 'admin';
          message: string;
          created_at: string;
        };
      };
    };
  };
};
