// ============================================================
// AIHub 社群 — Supabase 數據庫類型定義
// ============================================================

export type ProjectStatus = 'published' | 'pending' | 'rejected' | 'active' | 'hidden' | 'deleted'
export type Currency = 'usd' | 'hkd' | 'twd' | 'cny' | 'eur'
export type PurchaseStatus = 'pending' | 'paid' | 'refunded' | 'failed'

// ─── Row types ────────────────────────────────────────────────────────────────

export type Profile = {
  id: string
  username: string | null
  bio: string | null
  avatar_color: string | null
  created_at: string
  updated_at: string
}

export type Project = {
  id: string
  user_id: string
  title: string
  description: string | null
  demo_url: string | null
  screenshot_url: string | null
  source_url: string | null
  category: string | null
  platform: string | null
  tags: string[] | null
  vote_count: number
  comment_count: number
  status: ProjectStatus
  created_at: string
  updated_at: string
  // Monetization fields
  slug: string | null
  price_cents: number
  currency: Currency
  premium_content: string | null
  premium_url: string | null
  is_featured: boolean
  view_count: number
  purchase_count: number
}

export type Purchase = {
  id: string
  user_id: string | null
  project_id: string
  amount_cents: number
  currency: Currency
  platform_fee_cents: number
  creator_earnings_cents: number
  stripe_session_id: string | null
  stripe_payment_intent_id: string | null
  buyer_email: string | null
  status: PurchaseStatus
  created_at: string
  paid_at: string | null
}

export type Vote = {
  id: string
  user_id: string
  project_id: string
  created_at: string
}

export type Comment = {
  id: string
  user_id: string
  project_id: string
  content: string
  created_at: string
  updated_at: string
}

// ─── Supabase Database type (used by createClient generics) ───────────────────

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: {
          id: string
          username?: string | null
          bio?: string | null
          avatar_color?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string | null
          bio?: string | null
          avatar_color?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: Project
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          demo_url?: string | null
          screenshot_url?: string | null
          source_url?: string | null
          category?: string | null
          platform?: string | null
          tags?: string[] | null
          vote_count?: number
          comment_count?: number
          status?: ProjectStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          demo_url?: string | null
          screenshot_url?: string | null
          source_url?: string | null
          category?: string | null
          platform?: string | null
          tags?: string[] | null
          vote_count?: number
          comment_count?: number
          status?: ProjectStatus
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      votes: {
        Row: Vote
        Insert: {
          id?: string
          user_id: string
          project_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          project_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      comments: {
        Row: Comment
        Insert: {
          id?: string
          user_id: string
          project_id: string
          content: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          content?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      purchases: {
        Row: Purchase
        Insert: {
          id?: string
          user_id?: string | null
          project_id: string
          amount_cents: number
          currency?: Currency
          platform_fee_cents?: number
          creator_earnings_cents?: number
          stripe_session_id?: string | null
          stripe_payment_intent_id?: string | null
          buyer_email?: string | null
          status?: PurchaseStatus
          created_at?: string
          paid_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          project_id?: string
          amount_cents?: number
          currency?: Currency
          platform_fee_cents?: number
          creator_earnings_cents?: number
          stripe_session_id?: string | null
          stripe_payment_intent_id?: string | null
          buyer_email?: string | null
          status?: PurchaseStatus
          paid_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      creator_stats: {
        Row: {
          user_id: string
          project_count: number
          total_votes: number
          total_views: number
          total_sales: number
          total_earnings_cents: number
        }
      }
    }
    Functions: {
      has_purchased: {
        Args: { project_uuid: string }
        Returns: boolean
      }
      search_projects: {
        Args: { search_query: string; limit_count?: number }
        Returns: Project[]
      }
    }
    Enums: Record<string, never>
  }
}
