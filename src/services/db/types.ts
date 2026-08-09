/**
 * Conceptual Database Schema & Persistence Layer Abstraction
 */

export interface DBUserSchema {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface DBProfileSchema {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  level: number;
  total_xp: number;
  preferences: string; // JSON serialized
}

export interface DBSessionSchema {
  id: string;
  user_id: string;
  experience_id: string;
  started_at: string;
  completed_at: string | null;
  status: string;
}

export interface DBResultSchema {
  id: string;
  session_id: string;
  user_id: string;
  experience_id: string;
  raw_score: number;
  xp_earned: number;
  details_json: string;
  created_at: string;
}
