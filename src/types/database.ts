export interface RecruitmentStatusRow {
  role: string;
  roleKey?: string;
  count?: number; // total (deprecated - use total)
  total?: number;
  filled?: number;
  status?: "recruiting" | "urgent";
}

/** projects.status — 모집중 / 진행중 / 완료 */
export type ProjectLifecycleStatus = "hiring" | "ongoing" | "completed";

export interface Database {
  public: {
    Views: Record<string, never>;
    Functions: {
      create_task_with_wiki: {
        Args: {
          p_project_id: string;
          p_title: string;
          p_category: string;
          p_priority: string;
          p_assignee_id: string;
          p_requested_by: string;
          p_sort_order: number | null;
          p_due_date: string | null;
          p_description: string | null;
        };
        Returns: Record<string, unknown>;
      };
    };
    Enums: Record<string, never>;
    Tables: {
      projects: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          summary: string | null;
          content: string | null;
          goal: string | null;
          tech_stack: string[];
          manner_temp_target: string;
          gradient: string | null;
          team_leader_id: string | null;
          category: string | null;
          recruitment_status: RecruitmentStatusRow[] | null;
          visibility: string | null;
          duration_months: number | null;
          est_launch: string | null;
          status: ProjectLifecycleStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          summary?: string | null;
          content?: string | null;
          goal?: string | null;
          tech_stack: string[];
          manner_temp_target: string;
          gradient?: string | null;
          team_leader_id?: string | null;
          category?: string | null;
          recruitment_status?: RecruitmentStatusRow[] | null;
          status?: ProjectLifecycleStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          summary?: string | null;
          content?: string | null;
          goal?: string | null;
          tech_stack?: string[];
          manner_temp_target?: string;
          gradient?: string | null;
          team_leader_id?: string | null;
          category?: string | null;
          recruitment_status?: RecruitmentStatusRow[] | null;
          status?: ProjectLifecycleStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      peer_evaluations: {
        Row: {
          id: string;
          project_id: string;
          evaluator_id: string;
          evaluatee_id: string;
          score: number;
          quick_feedback: string[];
          additional_feedback: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          evaluator_id: string;
          evaluatee_id: string;
          score: number;
          quick_feedback?: string[];
          additional_feedback?: string | null;
          created_at?: string;
        };
        Update: {
          score?: number;
          quick_feedback?: string[];
          additional_feedback?: string | null;
        };
      };
      project_certificate_codes: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          code: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          code: string;
          created_at?: string;
        };
        Update: {
          code?: string;
          created_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          category: string;
          priority: "high" | "medium" | "low";
          status:
            | "requested"
            | "in_progress"
            | "feedback"
            | "completed"
            | "on_hold";
          assignee_id: string | null;
          requested_by: string | null;
          due_date: string | null;
          description: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          category?: string;
          priority?: "high" | "medium" | "low";
          status?:
            | "requested"
            | "in_progress"
            | "feedback"
            | "completed"
            | "on_hold";
          assignee_id?: string | null;
          requested_by?: string | null;
          due_date?: string | null;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          category?: string;
          priority?: "high" | "medium" | "low";
          status?:
            | "requested"
            | "in_progress"
            | "feedback"
            | "completed"
            | "on_hold";
          assignee_id?: string | null;
          requested_by?: string | null;
          due_date?: string | null;
          description?: string | null;
          sort_order?: number;
          updated_at?: string;
        };
      };
      task_comments: {
        Row: {
          id: string;
          task_id: string;
          project_id: string;
          author_id: string;
          body: string;
          transition: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          project_id: string;
          author_id: string;
          body: string;
          transition?: string | null;
          created_at?: string;
        };
        Update: {
          body?: string;
          transition?: string | null;
        };
      };
      task_wiki_pages: {
        Row: {
          id: string;
          task_id: string;
          project_id: string;
          title: string;
          body: string;
          associated_status:
            | "requested"
            | "in_progress"
            | "feedback"
            | "completed"
            | "on_hold";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          project_id: string;
          title: string;
          body?: string;
          associated_status?:
            | "requested"
            | "in_progress"
            | "feedback"
            | "completed"
            | "on_hold";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          body?: string;
          associated_status?:
            | "requested"
            | "in_progress"
            | "feedback"
            | "completed"
            | "on_hold";
          updated_at?: string;
        };
      };
      notices: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          content: string;
          category: string;
          author_id: string;
          pinned: boolean;
          send_email: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          content: string;
          category?: string;
          author_id: string;
          pinned?: boolean;
          send_email?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          content?: string;
          category?: string;
          pinned?: boolean;
          send_email?: boolean;
          updated_at?: string;
        };
      };
      announcements: {
        Row: {
          id: string;
          title: string;
          content: string;
          category: string;
          author_id: string;
          pinned: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          content: string;
          category?: string;
          author_id: string;
          pinned?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          content?: string;
          category?: string;
          pinned?: boolean;
          updated_at?: string;
        };
      };
      project_posts: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          content: string;
          category: string;
          author_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          content: string;
          category?: string;
          author_id: string;
          created_at?: string;
        };
        Update: {
          title?: string;
          content?: string;
          category?: string;
        };
      };
      post_comments: {
        Row: {
          id: string;
          post_id: string;
          author_id: string;
          content: string;
          parent_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          author_id: string;
          content: string;
          parent_id?: string | null;
          created_at?: string;
        };
        Update: {
          content?: string;
          parent_id?: string | null;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          link: string | null;
          read: boolean;
          is_ai_recommendation: boolean;
          ai_comment: string | null;
          source_project_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          link?: string | null;
          read?: boolean;
          is_ai_recommendation?: boolean;
          ai_comment?: string | null;
          source_project_id?: string | null;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          title?: string;
          message?: string;
          link?: string | null;
          read?: boolean;
          is_ai_recommendation?: boolean;
          ai_comment?: string | null;
          source_project_id?: string | null;
        };
      };
      /** 지원서 — 사용자 식별은 auth.users.id 와 동일한 `applicant_id` (컬럼명 user_id 아님) */
      applications: {
        Row: {
          id: string;
          project_id: string;
          applicant_id: string;
          role: string | null;
          tech_stack: string | null;
          message: string | null;
          status: "pending" | "accepted" | "rejected" | "canceled";
          rejection_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          applicant_id: string;
          role?: string | null;
          tech_stack?: string | null;
          message?: string | null;
          status?: "pending" | "accepted" | "rejected" | "canceled";
          rejection_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          project_id?: string;
          applicant_id?: string;
          message?: string | null;
          role?: string | null;
          tech_stack?: string | null;
          status?: "pending" | "accepted" | "rejected" | "canceled";
          rejection_reason?: string | null;
          updated_at?: string;
        };
      };
      manner_temp_logs: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          reason: "accept_bonus" | "completed_bonus";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          reason: "accept_bonus" | "completed_bonus";
          created_at?: string;
        };
        Update: {
          reason?: "accept_bonus" | "completed_bonus";
        };
      };
      chat_channels: {
        Row: {
          id: string;
          project_id: string;
          name: string;
          slug: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          name: string;
          slug: string;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string | null;
        };
      };
      chat_messages: {
        Row: {
          id: string;
          project_id: string;
          channel_id: string | null;
          author_id: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          channel_id?: string | null;
          author_id: string;
          content: string;
          created_at?: string;
        };
        Update: {
          content?: string;
          channel_id?: string | null;
        };
      };
      profiles: {
        Row: {
          id: string;
          /** auth.users.email 과 동기화 (민감 정보 — RLS로 리더/팀원 등만 조회) */
          email: string | null;
          full_name: string | null;
          /** 마이페이지 등에 표시하는 직업·역할 (선택) */
          occupation: string | null;
          role: string | null;
          avatar_url: string | null;
          success_rate: string | null;
          manner_temp: number | null;
          manner_temp_target: string | null;
          badges: string[];
          tech_stack: string[];
          primary_stack: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          occupation?: string | null;
          role?: string | null;
          avatar_url?: string | null;
          success_rate?: string | null;
          manner_temp?: number | null;
          manner_temp_target?: string | null;
          badges?: string[];
          tech_stack?: string[];
          primary_stack?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email?: string | null;
          full_name?: string | null;
          occupation?: string | null;
          role?: string | null;
          avatar_url?: string | null;
          success_rate?: string | null;
          manner_temp?: number | null;
          manner_temp_target?: string | null;
          badges?: string[];
          tech_stack?: string[];
          primary_stack?: string | null;
          updated_at?: string;
        };
      };
      shop_templates: {
        Row: {
          id: string;
          name: string;
          summary: string;
          tone: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          summary?: string;
          tone: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          name?: string;
          summary?: string;
          tone?: string;
          is_active?: boolean;
        };
        Relationships: [];
      };
      shop_applications: {
        Row: {
          id: string;
          user_id: string;
          status: string;
          template_id: string | null;
          cafe24_store_url: string | null;
          cafe24_design_login_id: string | null;
          cafe24_design_login_password: string | null;
          color_preset_id: string | null;
          font_preset_id: string | null;
          ui_preset_id: string | null;
          business_name: string | null;
          ceo_name: string | null;
          business_registration_number: string | null;
          mail_order_number: string | null;
          business_address: string | null;
          contact_phone: string | null;
          contact_email: string | null;
          contact_channel: string | null;
          industry: string | null;
          brand_name: string | null;
          tagline: string | null;
          about_body: string | null;
          primary_color: string | null;
          tone: string | null;
          logo_path: string | null;
          hero_image_paths: string[];
          products: unknown;
          highlights: unknown;
          faq: unknown;
          social_links: unknown;
          cta_shop_url: string | null;
          cta_inquiry: string | null;
          package_code: string | null;
          desired_launch_at: string | null;
          revision_note: string | null;
          admin_note: string | null;
          payload_snapshot: unknown;
          submitted_at: string | null;
          approved_at: string | null;
          published_at: string | null;
          handoff_status: string;
          handoff_checklist: unknown;
          cafe24_applied_at: string | null;
          customer_confirmed_at: string | null;
          post_publish_revision_limit: number;
          post_publish_revisions_used: number;
          revision_cycle_after_publish: boolean;
          last_mail_error: string | null;
          last_mail_event: string | null;
          last_mail_payload: unknown;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          status?: string;
          template_id?: string | null;
          cafe24_store_url?: string | null;
          cafe24_design_login_id?: string | null;
          cafe24_design_login_password?: string | null;
          color_preset_id?: string | null;
          font_preset_id?: string | null;
          ui_preset_id?: string | null;
          business_name?: string | null;
          ceo_name?: string | null;
          business_registration_number?: string | null;
          mail_order_number?: string | null;
          business_address?: string | null;
          contact_phone?: string | null;
          contact_email?: string | null;
          contact_channel?: string | null;
          industry?: string | null;
          brand_name?: string | null;
          tagline?: string | null;
          about_body?: string | null;
          primary_color?: string | null;
          tone?: string | null;
          logo_path?: string | null;
          hero_image_paths?: string[];
          products?: unknown;
          highlights?: unknown;
          faq?: unknown;
          social_links?: unknown;
          cta_shop_url?: string | null;
          cta_inquiry?: string | null;
          package_code?: string | null;
          desired_launch_at?: string | null;
          revision_note?: string | null;
          admin_note?: string | null;
          payload_snapshot?: unknown;
          submitted_at?: string | null;
          approved_at?: string | null;
          published_at?: string | null;
          handoff_status?: string;
          handoff_checklist?: unknown;
          cafe24_applied_at?: string | null;
          customer_confirmed_at?: string | null;
          post_publish_revision_limit?: number;
          post_publish_revisions_used?: number;
          revision_cycle_after_publish?: boolean;
          last_mail_error?: string | null;
          last_mail_event?: string | null;
          last_mail_payload?: unknown;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: string;
          template_id?: string | null;
          cafe24_store_url?: string | null;
          cafe24_design_login_id?: string | null;
          cafe24_design_login_password?: string | null;
          color_preset_id?: string | null;
          font_preset_id?: string | null;
          ui_preset_id?: string | null;
          business_name?: string | null;
          ceo_name?: string | null;
          business_registration_number?: string | null;
          mail_order_number?: string | null;
          business_address?: string | null;
          contact_phone?: string | null;
          contact_email?: string | null;
          contact_channel?: string | null;
          industry?: string | null;
          brand_name?: string | null;
          tagline?: string | null;
          about_body?: string | null;
          primary_color?: string | null;
          tone?: string | null;
          logo_path?: string | null;
          hero_image_paths?: string[];
          products?: unknown;
          highlights?: unknown;
          faq?: unknown;
          social_links?: unknown;
          cta_shop_url?: string | null;
          cta_inquiry?: string | null;
          package_code?: string | null;
          desired_launch_at?: string | null;
          revision_note?: string | null;
          admin_note?: string | null;
          payload_snapshot?: unknown;
          submitted_at?: string | null;
          approved_at?: string | null;
          published_at?: string | null;
          handoff_status?: string;
          handoff_checklist?: unknown;
          cafe24_applied_at?: string | null;
          customer_confirmed_at?: string | null;
          post_publish_revision_limit?: number;
          post_publish_revisions_used?: number;
          revision_cycle_after_publish?: boolean;
          last_mail_error?: string | null;
          last_mail_event?: string | null;
          last_mail_payload?: unknown;
          updated_at?: string;
        };
        Relationships: [];
      };
      shop_sites: {
        Row: {
          id: string;
          application_id: string;
          slug: string;
          template_id: string;
          status: string;
          preview_token: string | null;
          pending_preview_token: string | null;
          content: unknown;
          pending_content: unknown;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          slug: string;
          template_id: string;
          status?: string;
          preview_token?: string | null;
          pending_preview_token?: string | null;
          content?: unknown;
          pending_content?: unknown;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          slug?: string;
          template_id?: string;
          status?: string;
          preview_token?: string | null;
          pending_preview_token?: string | null;
          content?: unknown;
          pending_content?: unknown;
          published_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
  };
}
