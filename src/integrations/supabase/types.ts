export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      achievement_definitions: {
        Row: {
          category: string
          created_at: string | null
          description: string
          icon: string
          id: string
          is_active: boolean | null
          name: string
          points: number
          requirement_type: string
          requirement_value: number
          tier: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          description: string
          icon?: string
          id: string
          is_active?: boolean | null
          name: string
          points?: number
          requirement_type: string
          requirement_value: number
          tier?: string
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string
          icon?: string
          id?: string
          is_active?: boolean | null
          name?: string
          points?: number
          requirement_type?: string
          requirement_value?: number
          tier?: string
        }
        Relationships: []
      }
      ai_assistant_benchmarks: {
        Row: {
          conversation_id: string | null
          created_at: string
          error_message: string | null
          error_occurred: boolean
          explain_level: string
          feedback_type: string | null
          id: string
          input_tokens: number | null
          ip_address: string | null
          model_used: string
          output_tokens: number | null
          response_time_ms: number | null
          role_used: string
          total_tokens: number | null
          user_query_preview: string | null
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          created_at?: string
          error_message?: string | null
          error_occurred?: boolean
          explain_level?: string
          feedback_type?: string | null
          id?: string
          input_tokens?: number | null
          ip_address?: string | null
          model_used: string
          output_tokens?: number | null
          response_time_ms?: number | null
          role_used?: string
          total_tokens?: number | null
          user_query_preview?: string | null
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          error_message?: string | null
          error_occurred?: boolean
          explain_level?: string
          feedback_type?: string | null
          id?: string
          input_tokens?: number | null
          ip_address?: string | null
          model_used?: string
          output_tokens?: number | null
          response_time_ms?: number | null
          role_used?: string
          total_tokens?: number | null
          user_query_preview?: string | null
        }
        Relationships: []
      }
      ai_assistant_conversations: {
        Row: {
          created_at: string
          explain_level_used: string | null
          id: string
          is_favorite: boolean | null
          role_used: string | null
          share_id: string | null
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          explain_level_used?: string | null
          id?: string
          is_favorite?: boolean | null
          role_used?: string | null
          share_id?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          explain_level_used?: string | null
          id?: string
          is_favorite?: boolean | null
          role_used?: string | null
          share_id?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_assistant_feedback: {
        Row: {
          created_at: string
          feedback_type: string
          id: string
          message_content: string
          user_id: string | null
          user_query: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feedback_type: string
          id?: string
          message_content: string
          user_id?: string | null
          user_query: string
        }
        Update: {
          created_at?: string
          feedback_type?: string
          id?: string
          message_content?: string
          user_id?: string | null
          user_query?: string
        }
        Relationships: []
      }
      ai_assistant_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_assistant_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_assistant_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_daily_usage: {
        Row: {
          created_at: string
          daily_limit: number
          id: string
          request_count: number
          updated_at: string
          usage_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_limit?: number
          id?: string
          request_count?: number
          updated_at?: string
          usage_date?: string
        }
        Update: {
          created_at?: string
          daily_limit?: number
          id?: string
          request_count?: number
          updated_at?: string
          usage_date?: string
        }
        Relationships: []
      }
      ai_prompt_config: {
        Row: {
          category: string
          created_at: string
          id: string
          is_active: boolean
          prompt_key: string
          prompt_label: string
          prompt_text: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean
          prompt_key: string
          prompt_label: string
          prompt_text: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean
          prompt_key?: string
          prompt_label?: string
          prompt_text?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      annex_translations: {
        Row: {
          annex_id: string
          content: string
          created_at: string | null
          id: string
          is_published: boolean | null
          language_code: string
          reviewed_at: string | null
          reviewed_by: string | null
          title: string
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          annex_id: string
          content: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          annex_id?: string
          content?: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title?: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "annex_translations_annex_id_fkey"
            columns: ["annex_id"]
            isOneToOne: false
            referencedRelation: "annexes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "annex_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      annexes: {
        Row: {
          content: string
          created_at: string
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      annotation_tag_links: {
        Row: {
          annotation_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          annotation_id: string
          tag_id: string
        }
        Update: {
          annotation_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "annotation_tag_links_annotation_id_fkey"
            columns: ["annotation_id"]
            isOneToOne: false
            referencedRelation: "annotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "annotation_tag_links_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "annotation_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      annotation_tags: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      annotations: {
        Row: {
          comment: string | null
          content_id: string
          content_type: string
          created_at: string
          end_offset: number
          highlight_color: string | null
          id: string
          selected_text: string
          start_offset: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          content_id: string
          content_type: string
          created_at?: string
          end_offset: number
          highlight_color?: string | null
          id?: string
          selected_text: string
          start_offset: number
          updated_at?: string
          user_id: string
        }
        Update: {
          comment?: string | null
          content_id?: string
          content_type?: string
          created_at?: string
          end_offset?: number
          highlight_color?: string | null
          id?: string
          selected_text?: string
          start_offset?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      api_keys: {
        Row: {
          country_codes: string[]
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country_codes?: string[]
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          country_codes?: string[]
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      api_logs: {
        Row: {
          api_key_id: string | null
          country_code: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: string | null
          method: string
          obligation_id: string | null
          request_body: Json | null
          response_message: string | null
          status_code: number
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          api_key_id?: string | null
          country_code?: string | null
          created_at?: string
          endpoint: string
          id?: string
          ip_address?: string | null
          method: string
          obligation_id?: string | null
          request_body?: Json | null
          response_message?: string | null
          status_code: number
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          api_key_id?: string | null
          country_code?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: string | null
          method?: string
          obligation_id?: string | null
          request_body?: Json | null
          response_message?: string | null
          status_code?: number
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "api_logs_api_key_id_fkey"
            columns: ["api_key_id"]
            isOneToOne: false
            referencedRelation: "api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      api_rate_limits: {
        Row: {
          created_at: string
          id: string
          ip_address: string
          request_count: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_address: string
          request_count?: number
          window_start?: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string
          request_count?: number
          window_start?: string
        }
        Relationships: []
      }
      article_translations: {
        Row: {
          article_id: number
          content: string
          created_at: string | null
          id: string
          is_published: boolean | null
          language_code: string
          reviewed_at: string | null
          reviewed_by: string | null
          title: string
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          article_id: number
          content: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          article_id?: number
          content?: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title?: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "article_translations_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      articles: {
        Row: {
          article_number: number
          chapter_id: number | null
          content: string
          created_at: string
          id: number
          is_key_provision: boolean | null
          section_id: number | null
          stakeholder_tags: string[] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_number: number
          chapter_id?: number | null
          content: string
          created_at?: string
          id?: number
          is_key_provision?: boolean | null
          section_id?: number | null
          stakeholder_tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          article_number?: number
          chapter_id?: number | null
          content?: string
          created_at?: string
          id?: number
          is_key_provision?: boolean | null
          section_id?: number | null
          stakeholder_tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      chapter_translations: {
        Row: {
          chapter_id: number
          created_at: string | null
          description: string | null
          id: string
          is_published: boolean | null
          language_code: string
          reviewed_at: string | null
          reviewed_by: string | null
          title: string
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          chapter_id: number
          created_at?: string | null
          description?: string | null
          id?: string
          is_published?: boolean | null
          language_code: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          chapter_id?: number
          created_at?: string | null
          description?: string | null
          id?: string
          is_published?: boolean | null
          language_code?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title?: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chapter_translations_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chapter_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      chapters: {
        Row: {
          chapter_number: number
          created_at: string
          description: string | null
          id: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chapter_number: number
          created_at?: string
          description?: string | null
          id?: number
          title: string
          updated_at?: string
        }
        Update: {
          chapter_number?: number
          created_at?: string
          description?: string | null
          id?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      citizen_rights: {
        Row: {
          article_numbers: number[]
          category: string
          created_at: string
          description: string
          icon: string
          id: string
          is_active: boolean
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_numbers?: number[]
          category: string
          created_at?: string
          description: string
          icon?: string
          id: string
          is_active?: boolean
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          article_numbers?: number[]
          category?: string
          created_at?: string
          description?: string
          icon?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      comic_panel_images: {
        Row: {
          created_at: string
          id: string
          image_url: string
          panel_index: number
          story_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          panel_index: number
          story_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          panel_index?: number
          story_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      comitology_updates: {
        Row: {
          created_at: string
          id: string
          scraped_at: string
          scraped_content: string | null
          source_url: string | null
          summary: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          scraped_at?: string
          scraped_content?: string | null
          source_url?: string | null
          summary?: string | null
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          scraped_at?: string
          scraped_content?: string | null
          source_url?: string | null
          summary?: string | null
          title?: string
        }
        Relationships: []
      }
      country_legislation: {
        Row: {
          adoption_date: string | null
          country_code: string
          country_name: string
          created_at: string | null
          draft_date: string | null
          effective_date: string | null
          ehds_articles_referenced: number[] | null
          enforcement_details: Json | null
          enforcement_measures: string[] | null
          id: string
          implementing_act_ids: string[] | null
          language: string | null
          legislation_type: string | null
          official_title: string | null
          publication_date: string | null
          status: string | null
          status_notes: string | null
          summary: string | null
          tabled_date: string | null
          title: string
          updated_at: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          adoption_date?: string | null
          country_code: string
          country_name: string
          created_at?: string | null
          draft_date?: string | null
          effective_date?: string | null
          ehds_articles_referenced?: number[] | null
          enforcement_details?: Json | null
          enforcement_measures?: string[] | null
          id?: string
          implementing_act_ids?: string[] | null
          language?: string | null
          legislation_type?: string | null
          official_title?: string | null
          publication_date?: string | null
          status?: string | null
          status_notes?: string | null
          summary?: string | null
          tabled_date?: string | null
          title: string
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          adoption_date?: string | null
          country_code?: string
          country_name?: string
          created_at?: string | null
          draft_date?: string | null
          effective_date?: string | null
          ehds_articles_referenced?: number[] | null
          enforcement_details?: Json | null
          enforcement_measures?: string[] | null
          id?: string
          implementing_act_ids?: string[] | null
          language?: string | null
          legislation_type?: string | null
          official_title?: string | null
          publication_date?: string | null
          status?: string | null
          status_notes?: string | null
          summary?: string | null
          tabled_date?: string | null
          title?: string
          updated_at?: string | null
          url?: string | null
        }
        Relationships: []
      }
      country_obligation_status: {
        Row: {
          country_code: string
          created_at: string
          evidence_url: string | null
          id: string
          last_verified_at: string | null
          obligation_id: string
          status: Database["public"]["Enums"]["obligation_status"]
          status_notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          evidence_url?: string | null
          id?: string
          last_verified_at?: string | null
          obligation_id: string
          status?: Database["public"]["Enums"]["obligation_status"]
          status_notes?: string | null
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          evidence_url?: string | null
          id?: string
          last_verified_at?: string | null
          obligation_id?: string
          status?: Database["public"]["Enums"]["obligation_status"]
          status_notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_obligation_status_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "ehds_obligations"
            referencedColumns: ["id"]
          },
        ]
      }
      cross_regulation_references: {
        Row: {
          article_id: number
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          provision_reference: string
          provision_title: string | null
          regulation_name: string
          regulation_short_name: string
          relationship_type: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          article_id: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          provision_reference: string
          provision_title?: string | null
          regulation_name: string
          regulation_short_name: string
          relationship_type?: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          article_id?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          provision_reference?: string
          provision_title?: string | null
          regulation_name?: string
          regulation_short_name?: string
          relationship_type?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      definition_sources: {
        Row: {
          created_at: string
          definition_id: number
          id: string
          implementing_act_id: string | null
          source: string
          source_article: number | null
          source_text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          definition_id: number
          id?: string
          implementing_act_id?: string | null
          source: string
          source_article?: number | null
          source_text: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          definition_id?: number
          id?: string
          implementing_act_id?: string | null
          source?: string
          source_article?: number | null
          source_text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "definition_sources_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "definition_sources_implementing_act_id_fkey"
            columns: ["implementing_act_id"]
            isOneToOne: false
            referencedRelation: "implementing_acts"
            referencedColumns: ["id"]
          },
        ]
      }
      definition_translations: {
        Row: {
          created_at: string | null
          definition: string
          definition_id: number
          id: string
          is_published: boolean | null
          language_code: string
          reviewed_at: string | null
          reviewed_by: string | null
          term: string
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          definition: string
          definition_id: number
          id?: string
          is_published?: boolean | null
          language_code: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          term: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          definition?: string
          definition_id?: number
          id?: string
          is_published?: boolean | null
          language_code?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          term?: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "definition_translations_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "definition_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      definitions: {
        Row: {
          created_at: string
          definition: string
          id: number
          source: string | null
          source_article: number | null
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          definition: string
          id?: number
          source?: string | null
          source_article?: number | null
          term: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          definition?: string
          id?: number
          source?: string | null
          source_article?: number | null
          term?: string
          updated_at?: string
        }
        Relationships: []
      }
      downloadable_resources: {
        Row: {
          created_at: string | null
          description: string | null
          download_count: number | null
          file_url: string
          id: string
          is_published: boolean | null
          requires_email: boolean | null
          resource_type: string
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          download_count?: number | null
          file_url: string
          id?: string
          is_published?: boolean | null
          requires_email?: boolean | null
          resource_type: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          download_count?: number | null
          file_url?: string
          id?: string
          is_published?: boolean | null
          requires_email?: boolean | null
          resource_type?: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      ehds_faq_data_columns: {
        Row: {
          column_key: string
          id: string
          name: string
          sort_order: number
          table_id: string
        }
        ComputedFields: never
        Insert: {
          column_key: string
          id?: string
          name: string
          sort_order?: number
          table_id: string
        }
        Update: {
          column_key?: string
          id?: string
          name?: string
          sort_order?: number
          table_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ehds_faq_data_columns_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "ehds_faq_data_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      ehds_faq_data_rows: {
        Row: {
          id: string
          sort_order: number
          table_id: string
          values: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          sort_order?: number
          table_id: string
          values?: NonNullable<Json>
        }
        Update: {
          id?: string
          sort_order?: number
          table_id?: string
          values?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "ehds_faq_data_rows_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "ehds_faq_data_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      ehds_faq_data_tables: {
        Row: {
          created_at: string
          description: string | null
          faq_id: string
          id: string
          is_published: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          faq_id: string
          id?: string
          is_published?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          faq_id?: string
          id?: string
          is_published?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ehds_faq_data_tables_faq_id_fkey"
            columns: ["faq_id"]
            isOneToOne: false
            referencedRelation: "ehds_faqs"
            referencedColumns: ["id"]
          },
        ]
      }
      ehds_faq_footnotes: {
        Row: {
          content: string
          created_at: string | null
          faq_id: string
          id: string
          marker: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          faq_id: string
          id?: string
          marker: string
        }
        Update: {
          content?: string
          created_at?: string | null
          faq_id?: string
          id?: string
          marker?: string
        }
        Relationships: [
          {
            foreignKeyName: "ehds_faq_footnotes_faq_id_fkey"
            columns: ["faq_id"]
            isOneToOne: false
            referencedRelation: "ehds_faqs"
            referencedColumns: ["id"]
          },
        ]
      }
      ehds_faq_sync_log: {
        Row: {
          created_at: string | null
          error_message: string | null
          faqs_parsed: number | null
          footnotes_parsed: number | null
          id: string
          pdf_hash: string | null
          pdf_url: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_message?: string | null
          faqs_parsed?: number | null
          footnotes_parsed?: number | null
          id?: string
          pdf_hash?: string | null
          pdf_url?: string | null
          status?: string
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          faqs_parsed?: number | null
          footnotes_parsed?: number | null
          id?: string
          pdf_hash?: string | null
          pdf_url?: string | null
          status?: string
        }
        Relationships: []
      }
      ehds_faq_versions: {
        Row: {
          created_at: string
          faqs_updated_count: number | null
          id: string
          notes: string | null
          pdf_hash: string | null
          pdf_url: string | null
          release_date: string | null
          updated_at: string
          version_label: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          faqs_updated_count?: number | null
          id?: string
          notes?: string | null
          pdf_hash?: string | null
          pdf_url?: string | null
          release_date?: string | null
          updated_at?: string
          version_label: string
        }
        Update: {
          created_at?: string
          faqs_updated_count?: number | null
          id?: string
          notes?: string | null
          pdf_hash?: string | null
          pdf_url?: string | null
          release_date?: string | null
          updated_at?: string
          version_label?: string
        }
        Relationships: []
      }
      ehds_faqs: {
        Row: {
          answer: string
          chapter: string
          created_at: string | null
          document_version: string | null
          faq_number: number
          id: string
          is_published: boolean | null
          pdf_version: string | null
          question: string
          rich_content: string | null
          sort_order: number | null
          source_articles: string[] | null
          source_recitals: string[] | null
          source_references: string | null
          sub_category: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          answer: string
          chapter: string
          created_at?: string | null
          document_version?: string | null
          faq_number: number
          id?: string
          is_published?: boolean | null
          pdf_version?: string | null
          question: string
          rich_content?: string | null
          sort_order?: number | null
          source_articles?: string[] | null
          source_recitals?: string[] | null
          source_references?: string | null
          sub_category?: string | null
          updated_at?: string | null
        }
        Update: {
          answer?: string
          chapter?: string
          created_at?: string | null
          document_version?: string | null
          faq_number?: number
          id?: string
          is_published?: boolean | null
          pdf_version?: string | null
          question?: string
          rich_content?: string | null
          sort_order?: number | null
          source_articles?: string[] | null
          source_recitals?: string[] | null
          source_references?: string | null
          sub_category?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      ehds_obligations: {
        Row: {
          article_references: string[]
          category: Database["public"]["Enums"]["obligation_category"]
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_references?: string[]
          category: Database["public"]["Enums"]["obligation_category"]
          created_at?: string
          description?: string | null
          id: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          article_references?: string[]
          category?: Database["public"]["Enums"]["obligation_category"]
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      ehdsi_kpi_data: {
        Row: {
          approved_at: string
          approved_by: string | null
          country_code: string
          country_name: string
          created_at: string
          id: string
          kpi_category: string
          kpi_id: string
          kpi_name: string
          raw_data: Json | null
          reference_date: string | null
          source_url: string | null
          unit: string | null
          updated_at: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string
          approved_by?: string | null
          country_code: string
          country_name: string
          created_at?: string
          id?: string
          kpi_category?: string
          kpi_id: string
          kpi_name: string
          raw_data?: Json | null
          reference_date?: string | null
          source_url?: string | null
          unit?: string | null
          updated_at?: string
          value?: number | null
        }
        Update: {
          approved_at?: string
          approved_by?: string | null
          country_code?: string
          country_name?: string
          created_at?: string
          id?: string
          kpi_category?: string
          kpi_id?: string
          kpi_name?: string
          raw_data?: Json | null
          reference_date?: string | null
          source_url?: string | null
          unit?: string | null
          updated_at?: string
          value?: number | null
        }
        Relationships: []
      }
      ehdsi_kpi_staging: {
        Row: {
          country_code: string
          country_name: string
          created_at: string
          fetched_at: string
          id: string
          kpi_category: string
          kpi_id: string
          kpi_name: string
          raw_data: Json | null
          reference_date: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_url: string | null
          status: string
          unit: string | null
          updated_at: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          country_name: string
          created_at?: string
          fetched_at?: string
          id?: string
          kpi_category?: string
          kpi_id: string
          kpi_name: string
          raw_data?: Json | null
          reference_date?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_url?: string | null
          status?: string
          unit?: string | null
          updated_at?: string
          value?: number | null
        }
        Update: {
          country_code?: string
          country_name?: string
          created_at?: string
          fetched_at?: string
          id?: string
          kpi_category?: string
          kpi_id?: string
          kpi_name?: string
          raw_data?: Json | null
          reference_date?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_url?: string | null
          status?: string
          unit?: string | null
          updated_at?: string
          value?: number | null
        }
        Relationships: []
      }
      ehdsi_sync_history: {
        Row: {
          completed_at: string | null
          error_message: string | null
          id: string
          records_fetched: number | null
          records_new: number | null
          started_at: string
          status: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          error_message?: string | null
          id?: string
          records_fetched?: number | null
          records_new?: number | null
          started_at?: string
          status?: string
          triggered_by?: string | null
        }
        Update: {
          completed_at?: string | null
          error_message?: string | null
          id?: string
          records_fetched?: number | null
          records_new?: number | null
          started_at?: string
          status?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status?: string
          template_name?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          available_variables: string[]
          body_html: string
          created_at: string
          description: string | null
          id: string
          name: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_variables?: string[]
          body_html: string
          created_at?: string
          description?: string | null
          id: string
          name: string
          subject: string
          updated_at?: string
        }
        Update: {
          available_variables?: string[]
          body_html?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      eu_regulation_check_config: {
        Row: {
          check_times: string[]
          created_at: string
          id: string
          is_enabled: boolean
          last_checked_at: string | null
          last_content_hash: string | null
          target_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          check_times?: string[]
          created_at?: string
          id?: string
          is_enabled?: boolean
          last_checked_at?: string | null
          last_content_hash?: string | null
          target_url?: string
          updated_at?: string
        }
        Update: {
          check_times?: string[]
          created_at?: string
          id?: string
          is_enabled?: boolean
          last_checked_at?: string | null
          last_content_hash?: string | null
          target_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      eu_regulation_updates: {
        Row: {
          content_hash: string | null
          created_at: string
          description: string | null
          detected_at: string
          id: string
          review_notes: string | null
          reviewed_by: string | null
          scraped_content: string | null
          source_url: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_hash?: string | null
          created_at?: string
          description?: string | null
          detected_at?: string
          id?: string
          review_notes?: string | null
          reviewed_by?: string | null
          scraped_content?: string | null
          source_url: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          content_hash?: string | null
          created_at?: string
          description?: string | null
          detected_at?: string
          id?: string
          review_notes?: string | null
          reviewed_by?: string | null
          scraped_content?: string | null
          source_url?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_enabled: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id: string
          is_enabled?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_enabled?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      feedback_sync_lock: {
        Row: {
          id: string
          last_run_at: string | null
          locked_until: string
          paused_reason: string | null
        }
        ComputedFields: never
        Insert: {
          id: string
          last_run_at?: string | null
          locked_until?: string
          paused_reason?: string | null
        }
        Update: {
          id?: string
          last_run_at?: string | null
          locked_until?: string
          paused_reason?: string | null
        }
        Relationships: []
      }
      footnote_translations: {
        Row: {
          content: string
          created_at: string | null
          footnote_id: string
          id: string
          is_published: boolean | null
          language_code: string
          reviewed_at: string | null
          reviewed_by: string | null
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          footnote_id: string
          id?: string
          is_published?: boolean | null
          language_code: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          footnote_id?: string
          id?: string
          is_published?: boolean | null
          language_code?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "footnote_translations_footnote_id_fkey"
            columns: ["footnote_id"]
            isOneToOne: false
            referencedRelation: "footnotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "footnote_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      footnotes: {
        Row: {
          article_id: number | null
          content: string
          created_at: string
          id: string
          implementing_act_article_id: string | null
          implementing_act_recital_id: string | null
          marker: string
          recital_id: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_id?: number | null
          content: string
          created_at?: string
          id?: string
          implementing_act_article_id?: string | null
          implementing_act_recital_id?: string | null
          marker: string
          recital_id?: number | null
          updated_at?: string
        }
        Update: {
          article_id?: number | null
          content?: string
          created_at?: string
          id?: string
          implementing_act_article_id?: string | null
          implementing_act_recital_id?: string | null
          marker?: string
          recital_id?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "footnotes_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "footnotes_implementing_act_article_id_fkey"
            columns: ["implementing_act_article_id"]
            isOneToOne: false
            referencedRelation: "implementing_act_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "footnotes_implementing_act_recital_id_fkey"
            columns: ["implementing_act_recital_id"]
            isOneToOne: false
            referencedRelation: "implementing_act_recitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "footnotes_recital_id_fkey"
            columns: ["recital_id"]
            isOneToOne: false
            referencedRelation: "recitals"
            referencedColumns: ["id"]
          },
        ]
      }
      header_items: {
        Row: {
          component_key: string
          created_at: string
          id: string
          is_visible: boolean
          label: string
          show_on_desktop: boolean
          show_on_mobile: boolean
          show_when_logged_in: boolean
          show_when_logged_out: boolean
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          component_key: string
          created_at?: string
          id: string
          is_visible?: boolean
          label: string
          show_on_desktop?: boolean
          show_on_mobile?: boolean
          show_when_logged_in?: boolean
          show_when_logged_out?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          component_key?: string
          created_at?: string
          id?: string
          is_visible?: boolean
          label?: string
          show_on_desktop?: boolean
          show_on_mobile?: boolean
          show_when_logged_in?: boolean
          show_when_logged_out?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      health_authorities: {
        Row: {
          address: string | null
          authority_type: Database["public"]["Enums"]["authority_type"]
          country_code: string
          country_name: string
          created_at: string
          description: string | null
          ehds_role: string | null
          email: string | null
          id: string
          key_contacts: Json | null
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          name: string
          news_updates: Json | null
          phone: string | null
          related_legislation: string[] | null
          status: Database["public"]["Enums"]["authority_status"]
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          authority_type: Database["public"]["Enums"]["authority_type"]
          country_code: string
          country_name: string
          created_at?: string
          description?: string | null
          ehds_role?: string | null
          email?: string | null
          id?: string
          key_contacts?: Json | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name: string
          news_updates?: Json | null
          phone?: string | null
          related_legislation?: string[] | null
          status?: Database["public"]["Enums"]["authority_status"]
          updated_at?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          authority_type?: Database["public"]["Enums"]["authority_type"]
          country_code?: string
          country_name?: string
          created_at?: string
          description?: string | null
          ehds_role?: string | null
          email?: string | null
          id?: string
          key_contacts?: Json | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name?: string
          news_updates?: Json | null
          phone?: string | null
          related_legislation?: string[] | null
          status?: Database["public"]["Enums"]["authority_status"]
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      healthcare_patient_rights: {
        Row: {
          article_number: number
          created_at: string
          description: string
          id: string
          is_active: boolean
          practical_implication: string
          right_name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_number: number
          created_at?: string
          description: string
          id?: string
          is_active?: boolean
          practical_implication: string
          right_name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          article_number?: number
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          practical_implication?: string
          right_name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      healthcare_workflow_steps: {
        Row: {
          action: string
          article_numbers: number[]
          created_at: string
          ehds_reference: string
          id: string
          step_number: number
          updated_at: string
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          article_numbers?: number[]
          created_at?: string
          ehds_reference: string
          id?: string
          step_number: number
          updated_at?: string
          workflow_id: string
        }
        Update: {
          action?: string
          article_numbers?: number[]
          created_at?: string
          ehds_reference?: string
          id?: string
          step_number?: number
          updated_at?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "healthcare_workflow_steps_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "healthcare_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      healthcare_workflows: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          is_active: boolean
          key_takeaway: string
          scenario: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          icon?: string
          id: string
          is_active?: boolean
          key_takeaway: string
          scenario: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          is_active?: boolean
          key_takeaway?: string
          scenario?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      healthtech_compliance_categories: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          is_active: boolean
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          icon?: string
          id: string
          is_active?: boolean
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      healthtech_compliance_items: {
        Row: {
          article_references: number[]
          category_id: string
          created_at: string
          description: string
          evidence_hint: string
          id: string
          is_active: boolean
          priority: string
          requirement: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_references?: number[]
          category_id: string
          created_at?: string
          description: string
          evidence_hint: string
          id: string
          is_active?: boolean
          priority?: string
          requirement: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          article_references?: number[]
          category_id?: string
          created_at?: string
          description?: string
          evidence_hint?: string
          id?: string
          is_active?: boolean
          priority?: string
          requirement?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "healthtech_compliance_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "healthtech_compliance_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      help_center_faq: {
        Row: {
          answer: string
          category: string
          created_at: string
          id: string
          is_published: boolean
          question: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      implementation_agent_candidates: {
        Row: {
          confidence: number
          country_code: string
          created_at: string
          decided_at: string | null
          evidence_date: string | null
          evidence_quote: string
          expected_updated_at: string | null
          fingerprint: string
          id: string
          obligation_id: string
          proposed_status: Database["public"]["Enums"]["obligation_status"]
          qualifies: boolean
          reason: string
          source_id: string
          state: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          confidence: number
          country_code: string
          created_at?: string
          decided_at?: string | null
          evidence_date?: string | null
          evidence_quote: string
          expected_updated_at?: string | null
          fingerprint: string
          id?: string
          obligation_id: string
          proposed_status: Database["public"]["Enums"]["obligation_status"]
          qualifies?: boolean
          reason: string
          source_id: string
          state?: string
          summary: string
        }
        Update: {
          confidence?: number
          country_code?: string
          created_at?: string
          decided_at?: string | null
          evidence_date?: string | null
          evidence_quote?: string
          expected_updated_at?: string | null
          fingerprint?: string
          id?: string
          obligation_id?: string
          proposed_status?: Database["public"]["Enums"]["obligation_status"]
          qualifies?: boolean
          reason?: string
          source_id?: string
          state?: string
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "implementation_agent_candidates_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "ehds_obligations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "implementation_agent_candidates_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "implementation_agent_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      implementation_agent_runs: {
        Row: {
          candidates: number
          error: string | null
          finished_at: string | null
          id: string
          published: number
          source_id: string | null
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          candidates?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          published?: number
          source_id?: string | null
          started_at?: string
          status?: string
        }
        Update: {
          candidates?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          published?: number
          source_id?: string | null
          started_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "implementation_agent_runs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "implementation_agent_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      implementation_agent_settings: {
        Row: {
          auto_publish: boolean
          cron_token: string
          enabled: boolean
          id: boolean
          paused_reason: string | null
        }
        ComputedFields: never
        Insert: {
          auto_publish?: boolean
          cron_token?: string
          enabled?: boolean
          id?: boolean
          paused_reason?: string | null
        }
        Update: {
          auto_publish?: boolean
          cron_token?: string
          enabled?: boolean
          id?: boolean
          paused_reason?: string | null
        }
        Relationships: []
      }
      implementation_agent_sources: {
        Row: {
          content_hash: string | null
          country_code: string | null
          enabled: boolean
          id: string
          last_checked_at: string | null
          last_error: string | null
          official: boolean
          publisher: string
          url: string
        }
        ComputedFields: never
        Insert: {
          content_hash?: string | null
          country_code?: string | null
          enabled?: boolean
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          official?: boolean
          publisher: string
          url: string
        }
        Update: {
          content_hash?: string | null
          country_code?: string | null
          enabled?: boolean
          id?: string
          last_checked_at?: string | null
          last_error?: string | null
          official?: boolean
          publisher?: string
          url?: string
        }
        Relationships: []
      }
      implementation_tracker_config: {
        Row: {
          created_at: string
          dha_active_value: number
          dha_inactive_value: number
          dha_pending_value: number
          dha_planned_value: number
          dha_weight: number
          general_weight: number
          hdab_active_value: number
          hdab_inactive_value: number
          hdab_pending_value: number
          hdab_planned_value: number
          hdab_weight: number
          id: string
          legislation_adopted_statuses: string[]
          legislation_weight: number
          primary_use_weight: number
          secondary_use_weight: number
          status_completed_value: number
          status_in_progress_value: number
          status_not_started_value: number
          status_partial_value: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dha_active_value?: number
          dha_inactive_value?: number
          dha_pending_value?: number
          dha_planned_value?: number
          dha_weight?: number
          general_weight?: number
          hdab_active_value?: number
          hdab_inactive_value?: number
          hdab_pending_value?: number
          hdab_planned_value?: number
          hdab_weight?: number
          id?: string
          legislation_adopted_statuses?: string[]
          legislation_weight?: number
          primary_use_weight?: number
          secondary_use_weight?: number
          status_completed_value?: number
          status_in_progress_value?: number
          status_not_started_value?: number
          status_partial_value?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          dha_active_value?: number
          dha_inactive_value?: number
          dha_pending_value?: number
          dha_planned_value?: number
          dha_weight?: number
          general_weight?: number
          hdab_active_value?: number
          hdab_inactive_value?: number
          hdab_pending_value?: number
          hdab_planned_value?: number
          hdab_weight?: number
          id?: string
          legislation_adopted_statuses?: string[]
          legislation_weight?: number
          primary_use_weight?: number
          secondary_use_weight?: number
          status_completed_value?: number
          status_in_progress_value?: number
          status_not_started_value?: number
          status_partial_value?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      implementing_act_article_translations: {
        Row: {
          article_id: string
          content: string
          created_at: string | null
          id: string
          is_published: boolean | null
          language_code: string
          reviewed_at: string | null
          reviewed_by: string | null
          title: string
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          article_id: string
          content: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          article_id?: string
          content?: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title?: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_article_translations_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "implementing_act_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "implementing_act_article_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      implementing_act_articles: {
        Row: {
          article_number: number
          content: string
          created_at: string
          id: string
          implementing_act_id: string
          section_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_number: number
          content: string
          created_at?: string
          id?: string
          implementing_act_id: string
          section_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          article_number?: number
          content?: string
          created_at?: string
          id?: string
          implementing_act_id?: string
          section_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_articles_implementing_act_id_fkey"
            columns: ["implementing_act_id"]
            isOneToOne: false
            referencedRelation: "implementing_acts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "implementing_act_articles_section_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "implementing_act_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      implementing_act_changes: {
        Row: {
          change_type: string
          created_at: string
          id: string
          implementing_act_id: string
          is_significant: boolean
          original_text: string | null
          revised_text: string | null
          section_reference: string | null
          sort_order: number
          summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          change_type?: string
          created_at?: string
          id?: string
          implementing_act_id: string
          is_significant?: boolean
          original_text?: string | null
          revised_text?: string | null
          section_reference?: string | null
          sort_order?: number
          summary: string
          updated_at?: string
        }
        Update: {
          change_type?: string
          created_at?: string
          id?: string
          implementing_act_id?: string
          is_significant?: boolean
          original_text?: string | null
          revised_text?: string | null
          section_reference?: string | null
          sort_order?: number
          summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_changes_implementing_act_id_fkey"
            columns: ["implementing_act_id"]
            isOneToOne: false
            referencedRelation: "implementing_acts"
            referencedColumns: ["id"]
          },
        ]
      }
      implementing_act_data_columns: {
        Row: {
          column_key: string
          created_at: string | null
          id: string
          name: string
          sort_order: number | null
          table_id: string
        }
        ComputedFields: never
        Insert: {
          column_key: string
          created_at?: string | null
          id?: string
          name: string
          sort_order?: number | null
          table_id: string
        }
        Update: {
          column_key?: string
          created_at?: string | null
          id?: string
          name?: string
          sort_order?: number | null
          table_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_data_columns_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "implementing_act_data_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      implementing_act_data_rows: {
        Row: {
          created_at: string | null
          id: string
          sort_order: number | null
          table_id: string
          updated_at: string | null
          values: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          sort_order?: number | null
          table_id: string
          updated_at?: string | null
          values?: NonNullable<Json>
        }
        Update: {
          created_at?: string | null
          id?: string
          sort_order?: number | null
          table_id?: string
          updated_at?: string | null
          values?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_data_rows_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "implementing_act_data_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      implementing_act_data_tables: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          implementing_act_id: string
          is_published: boolean | null
          name: string
          sort_order: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          implementing_act_id: string
          is_published?: boolean | null
          name: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          implementing_act_id?: string
          is_published?: boolean | null
          name?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      implementing_act_feedback: {
        Row: {
          analyzed_at: string | null
          attachments: NonNullable<Json>
          company_size: string | null
          country: string | null
          created_at: string
          date_feedback: string | null
          feedback: string
          id: number
          implementing_act_id: string
          language: string | null
          organization: string | null
          publication_id: number | null
          sentiment: string | null
          sentiment_score: number | null
          user_type: string | null
        }
        ComputedFields: never
        Insert: {
          analyzed_at?: string | null
          attachments?: NonNullable<Json>
          company_size?: string | null
          country?: string | null
          created_at?: string
          date_feedback?: string | null
          feedback?: string
          id: number
          implementing_act_id: string
          language?: string | null
          organization?: string | null
          publication_id?: number | null
          sentiment?: string | null
          sentiment_score?: number | null
          user_type?: string | null
        }
        Update: {
          analyzed_at?: string | null
          attachments?: NonNullable<Json>
          company_size?: string | null
          country?: string | null
          created_at?: string
          date_feedback?: string | null
          feedback?: string
          id?: number
          implementing_act_id?: string
          language?: string | null
          organization?: string | null
          publication_id?: number | null
          sentiment?: string | null
          sentiment_score?: number | null
          user_type?: string | null
        }
        Relationships: []
      }
      implementing_act_feedback_analysis: {
        Row: {
          analyzed_count: number
          by_country: NonNullable<Json>
          by_user_type: NonNullable<Json>
          implementing_act_id: string
          initiative_id: string | null
          key_themes: NonNullable<Json>
          last_error: string | null
          last_synced_at: string | null
          sentiment_counts: NonNullable<Json>
          status: string
          summary_comment_count: number
          themes_summary: string | null
          total_count: number
          updated_at: string
          word_cloud: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          analyzed_count?: number
          by_country?: NonNullable<Json>
          by_user_type?: NonNullable<Json>
          implementing_act_id: string
          initiative_id?: string | null
          key_themes?: NonNullable<Json>
          last_error?: string | null
          last_synced_at?: string | null
          sentiment_counts?: NonNullable<Json>
          status?: string
          summary_comment_count?: number
          themes_summary?: string | null
          total_count?: number
          updated_at?: string
          word_cloud?: NonNullable<Json>
        }
        Update: {
          analyzed_count?: number
          by_country?: NonNullable<Json>
          by_user_type?: NonNullable<Json>
          implementing_act_id?: string
          initiative_id?: string | null
          key_themes?: NonNullable<Json>
          last_error?: string | null
          last_synced_at?: string | null
          sentiment_counts?: NonNullable<Json>
          status?: string
          summary_comment_count?: number
          themes_summary?: string | null
          total_count?: number
          updated_at?: string
          word_cloud?: NonNullable<Json>
        }
        Relationships: []
      }
      implementing_act_linkedin_posts: {
        Row: {
          author_name: string | null
          created_at: string
          description: string | null
          id: string
          implementing_act_id: string
          post_url: string
          posted_at: string | null
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          created_at?: string
          description?: string | null
          id?: string
          implementing_act_id: string
          post_url: string
          posted_at?: string | null
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          author_name?: string | null
          created_at?: string
          description?: string | null
          id?: string
          implementing_act_id?: string
          post_url?: string
          posted_at?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      implementing_act_recital_translations: {
        Row: {
          content: string
          created_at: string | null
          id: string
          is_published: boolean | null
          language_code: string
          recital_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code: string
          recital_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code?: string
          recital_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_recital_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "implementing_act_recital_translations_recital_id_fkey"
            columns: ["recital_id"]
            isOneToOne: false
            referencedRelation: "implementing_act_recitals"
            referencedColumns: ["id"]
          },
        ]
      }
      implementing_act_recitals: {
        Row: {
          content: string
          created_at: string
          id: string
          implementing_act_id: string
          recital_number: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          implementing_act_id: string
          recital_number: number
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          implementing_act_id?: string
          recital_number?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_recitals_implementing_act_id_fkey"
            columns: ["implementing_act_id"]
            isOneToOne: false
            referencedRelation: "implementing_acts"
            referencedColumns: ["id"]
          },
        ]
      }
      implementing_act_sections: {
        Row: {
          created_at: string
          id: string
          implementing_act_id: string
          section_number: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          implementing_act_id: string
          section_number: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          implementing_act_id?: string
          section_number?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_sections_implementing_act_id_fkey"
            columns: ["implementing_act_id"]
            isOneToOne: false
            referencedRelation: "implementing_acts"
            referencedColumns: ["id"]
          },
        ]
      }
      implementing_act_subscriptions: {
        Row: {
          created_at: string
          email: string
          id: string
          implementing_act_id: string | null
          subscribe_all: boolean
          unsubscribe_token: string
          verification_token: string | null
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          implementing_act_id?: string | null
          subscribe_all?: boolean
          unsubscribe_token?: string
          verification_token?: string | null
          verified?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          implementing_act_id?: string | null
          subscribe_all?: boolean
          unsubscribe_token?: string
          verification_token?: string | null
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_subscriptions_implementing_act_id_fkey"
            columns: ["implementing_act_id"]
            isOneToOne: false
            referencedRelation: "implementing_acts"
            referencedColumns: ["id"]
          },
        ]
      }
      implementing_act_translations: {
        Row: {
          created_at: string | null
          description: string
          id: string
          implementing_act_id: string
          is_published: boolean | null
          language_code: string
          reviewed_at: string | null
          reviewed_by: string | null
          title: string
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          implementing_act_id: string
          is_published?: boolean | null
          language_code: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          implementing_act_id?: string
          is_published?: boolean | null
          language_code?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          title?: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "implementing_act_translations_implementing_act_id_fkey"
            columns: ["implementing_act_id"]
            isOneToOne: false
            referencedRelation: "implementing_acts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "implementing_act_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      implementing_acts: {
        Row: {
          adoption_date: string | null
          article_reference: string
          created_at: string
          date_of_effect: string | null
          deliverable_link: string | null
          deliverable_name: string | null
          description: string
          entry_into_force_date: string | null
          feedback_close_alert_pending: boolean
          feedback_deadline: string | null
          feedback_link: string | null
          id: string
          official_link: string | null
          previous_status: string | null
          related_articles: number[] | null
          status: string
          theme: string
          themes: string[] | null
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adoption_date?: string | null
          article_reference: string
          created_at?: string
          date_of_effect?: string | null
          deliverable_link?: string | null
          deliverable_name?: string | null
          description: string
          entry_into_force_date?: string | null
          feedback_close_alert_pending?: boolean
          feedback_deadline?: string | null
          feedback_link?: string | null
          id: string
          official_link?: string | null
          previous_status?: string | null
          related_articles?: number[] | null
          status: string
          theme: string
          themes?: string[] | null
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          adoption_date?: string | null
          article_reference?: string
          created_at?: string
          date_of_effect?: string | null
          deliverable_link?: string | null
          deliverable_name?: string | null
          description?: string
          entry_into_force_date?: string | null
          feedback_close_alert_pending?: boolean
          feedback_deadline?: string | null
          feedback_link?: string | null
          id?: string
          official_link?: string | null
          previous_status?: string | null
          related_articles?: number[] | null
          status?: string
          theme?: string
          themes?: string[] | null
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      joint_action_deliverables: {
        Row: {
          created_at: string
          deliverable_link: string
          deliverable_name: string
          id: string
          joint_action_name: string
          project_type: string
          related_articles: number[] | null
          related_implementing_acts: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deliverable_link: string
          deliverable_name: string
          id?: string
          joint_action_name: string
          project_type?: string
          related_articles?: number[] | null
          related_implementing_acts?: string[] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          deliverable_link?: string
          deliverable_name?: string
          id?: string
          joint_action_name?: string
          project_type?: string
          related_articles?: number[] | null
          related_implementing_acts?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      languages: {
        Row: {
          code: string
          created_at: string | null
          is_active: boolean | null
          name: string
          native_name: string
          sort_order: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          is_active?: boolean | null
          name: string
          native_name: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          is_active?: boolean | null
          name?: string
          native_name?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      leaderboard_contributions: {
        Row: {
          category: string
          contributor_hash: string | null
          country_code: string
          country_name: string
          created_at: string
          id: string
          points: number
          session_id: string | null
          source_detail: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          contributor_hash?: string | null
          country_code: string
          country_name: string
          created_at?: string
          id?: string
          points?: number
          session_id?: string | null
          source_detail?: string | null
          user_id?: string | null
        }
        Update: {
          category?: string
          contributor_hash?: string | null
          country_code?: string
          country_name?: string
          created_at?: string
          id?: string
          points?: number
          session_id?: string | null
          source_detail?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      legislation_obligation_links: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          legislation_id: string
          notes: string | null
          obligation_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          legislation_id: string
          notes?: string | null
          obligation_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          legislation_id?: string
          notes?: string | null
          obligation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "legislation_obligation_links_legislation_id_fkey"
            columns: ["legislation_id"]
            isOneToOne: false
            referencedRelation: "country_legislation"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "legislation_obligation_links_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "ehds_obligations"
            referencedColumns: ["id"]
          },
        ]
      }
      mfa_email_challenges: {
        Row: {
          attempts: number
          code_hash: string
          expires_at: string
          purpose: string
          sent_at: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          expires_at: string
          purpose: string
          sent_at?: string
          session_id: string
          user_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          expires_at?: string
          purpose?: string
          sent_at?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      mfa_settings: {
        Row: {
          allowed_methods: string[]
          created_at: string
          enforcement_enabled: boolean
          enforcement_start_date: string | null
          grace_period_end_date: string | null
          id: string
          reminder_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowed_methods?: string[]
          created_at?: string
          enforcement_enabled?: boolean
          enforcement_start_date?: string | null
          grace_period_end_date?: string | null
          id?: string
          reminder_enabled?: boolean
          updated_at?: string
        }
        Update: {
          allowed_methods?: string[]
          created_at?: string
          enforcement_enabled?: boolean
          enforcement_start_date?: string | null
          grace_period_end_date?: string | null
          id?: string
          reminder_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      mfa_verified_sessions: {
        Row: {
          session_id: string
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          session_id: string
          user_id: string
          verified_at?: string
        }
        Update: {
          session_id?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      news_summaries: {
        Row: {
          created_at: string
          generated_by: string | null
          id: string
          is_published: boolean
          sources: string[] | null
          summary: string
          title: string
          updated_at: string
          week_end: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_by?: string | null
          id?: string
          is_published?: boolean
          sources?: string[] | null
          summary: string
          title: string
          updated_at?: string
          week_end: string
          week_start: string
        }
        Update: {
          created_at?: string
          generated_by?: string | null
          id?: string
          is_published?: boolean
          sources?: string[] | null
          summary?: string
          title?: string
          updated_at?: string
          week_end?: string
          week_start?: string
        }
        Relationships: []
      }
      news_summary_translations: {
        Row: {
          created_at: string | null
          id: string
          is_published: boolean | null
          language_code: string
          news_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          summary: string
          title: string
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code: string
          news_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          summary: string
          title: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code?: string
          news_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          summary?: string
          title?: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "news_summary_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "news_summary_translations_news_id_fkey"
            columns: ["news_id"]
            isOneToOne: false
            referencedRelation: "news_summaries"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscriptions: {
        Row: {
          created_at: string | null
          email: string
          id: string
          is_verified: boolean | null
          name: string | null
          source: string | null
          unsubscribed_at: string | null
          updated_at: string | null
          verification_token: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          is_verified?: boolean | null
          name?: string | null
          source?: string | null
          unsubscribed_at?: string | null
          updated_at?: string | null
          verification_token?: string | null
          verified_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          is_verified?: boolean | null
          name?: string | null
          source?: string | null
          unsubscribed_at?: string | null
          updated_at?: string | null
          verification_token?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          is_active: boolean
          message: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          message: string
          title: string
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean
          message?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      obligation_evidence: {
        Row: {
          country_code: string
          created_at: string
          description: string | null
          evidence_type: Database["public"]["Enums"]["evidence_type"]
          file_name: string | null
          file_path: string | null
          file_size: number | null
          file_type: string | null
          id: string
          obligation_id: string
          title: string
          updated_at: string
          uploaded_by: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          description?: string | null
          evidence_type: Database["public"]["Enums"]["evidence_type"]
          file_name?: string | null
          file_path?: string | null
          file_size?: number | null
          file_type?: string | null
          id?: string
          obligation_id: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
          url?: string | null
        }
        Update: {
          country_code?: string
          created_at?: string
          description?: string | null
          evidence_type?: Database["public"]["Enums"]["evidence_type"]
          file_name?: string | null
          file_path?: string | null
          file_size?: number | null
          file_type?: string | null
          id?: string
          obligation_id?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "obligation_evidence_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "ehds_obligations"
            referencedColumns: ["id"]
          },
        ]
      }
      obligation_status_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          country_code: string
          id: string
          new_status: string
          notes: string | null
          obligation_id: string
          old_status: string | null
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          country_code: string
          id?: string
          new_status: string
          notes?: string | null
          obligation_id: string
          old_status?: string | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          country_code?: string
          id?: string
          new_status?: string
          notes?: string | null
          obligation_id?: string
          old_status?: string | null
        }
        Relationships: []
      }
      onboarding_steps: {
        Row: {
          created_at: string
          description: string
          icon: string | null
          id: string
          is_active: boolean | null
          step_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          icon?: string | null
          id?: string
          is_active?: boolean | null
          step_order: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string | null
          id?: string
          is_active?: boolean | null
          step_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      page_content: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          id: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      parsing_patterns: {
        Row: {
          adoption_marker: string | null
          annex_pattern: string | null
          article_pattern: string | null
          boundary_markers: Json | null
          chapter_pattern: string | null
          created_at: string
          created_by: string | null
          failure_count: number
          id: string
          language_code: string
          last_used_at: string | null
          notes: string | null
          recital_pattern: string | null
          section_boundaries: Json | null
          source_type: string
          source_url: string | null
          success_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adoption_marker?: string | null
          annex_pattern?: string | null
          article_pattern?: string | null
          boundary_markers?: Json | null
          chapter_pattern?: string | null
          created_at?: string
          created_by?: string | null
          failure_count?: number
          id?: string
          language_code: string
          last_used_at?: string | null
          notes?: string | null
          recital_pattern?: string | null
          section_boundaries?: Json | null
          source_type: string
          source_url?: string | null
          success_count?: number
          updated_at?: string
        }
        Update: {
          adoption_marker?: string | null
          annex_pattern?: string | null
          article_pattern?: string | null
          boundary_markers?: Json | null
          chapter_pattern?: string | null
          created_at?: string
          created_by?: string | null
          failure_count?: number
          id?: string
          language_code?: string
          last_used_at?: string | null
          notes?: string | null
          recital_pattern?: string | null
          section_boundaries?: Json | null
          source_type?: string
          source_url?: string | null
          success_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      plain_language_feedback: {
        Row: {
          comment: string | null
          created_at: string
          feedback_type: string
          id: string
          session_id: string | null
          translation_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          feedback_type: string
          id?: string
          session_id?: string | null
          translation_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          feedback_type?: string
          id?: string
          session_id?: string | null
          translation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plain_language_feedback_translation_id_fkey"
            columns: ["translation_id"]
            isOneToOne: false
            referencedRelation: "plain_language_translations"
            referencedColumns: ["id"]
          },
        ]
      }
      plain_language_translations: {
        Row: {
          content_id: number
          content_type: string
          created_at: string
          generated_by: string
          id: string
          is_published: boolean
          plain_language_text: string
          reviewed_at: string | null
          reviewed_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_id: number
          content_type: string
          created_at?: string
          generated_by?: string
          id?: string
          is_published?: boolean
          plain_language_text: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
        }
        Update: {
          content_id?: number
          content_type?: string
          created_at?: string
          generated_by?: string
          id?: string
          is_published?: boolean
          plain_language_text?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          leaderboard_country_code: string | null
          leaderboard_country_name: string | null
          preferred_ai_role: string | null
          preferred_explain_level: string | null
          stakeholder_filter: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          leaderboard_country_code?: string | null
          leaderboard_country_name?: string | null
          preferred_ai_role?: string | null
          preferred_explain_level?: string | null
          stakeholder_filter?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          leaderboard_country_code?: string | null
          leaderboard_country_name?: string | null
          preferred_ai_role?: string | null
          preferred_explain_level?: string | null
          stakeholder_filter?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      published_works: {
        Row: {
          affiliated_organization: string
          created_at: string
          flag_reason: string | null
          flagged_at: string | null
          flagged_by: string | null
          id: string
          is_auto_discovered: boolean | null
          is_flagged: boolean | null
          link: string
          name: string
          related_articles: number[] | null
          related_implementing_acts: string[] | null
          source_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliated_organization: string
          created_at?: string
          flag_reason?: string | null
          flagged_at?: string | null
          flagged_by?: string | null
          id?: string
          is_auto_discovered?: boolean | null
          is_flagged?: boolean | null
          link: string
          name: string
          related_articles?: number[] | null
          related_implementing_acts?: string[] | null
          source_url?: string | null
          updated_at?: string
        }
        Update: {
          affiliated_organization?: string
          created_at?: string
          flag_reason?: string | null
          flagged_at?: string | null
          flagged_by?: string | null
          id?: string
          is_auto_discovered?: boolean | null
          is_flagged?: boolean | null
          link?: string
          name?: string
          related_articles?: number[] | null
          related_implementing_acts?: string[] | null
          source_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      qa_test_results: {
        Row: {
          checks: NonNullable<Json>
          created_at: string
          failed: number
          id: string
          passed: number
          pending: number
          run_at: string
          run_by: string | null
          total_checks: number
        }
        ComputedFields: never
        Insert: {
          checks?: NonNullable<Json>
          created_at?: string
          failed: number
          id?: string
          passed: number
          pending: number
          run_at?: string
          run_by?: string | null
          total_checks: number
        }
        Update: {
          checks?: NonNullable<Json>
          created_at?: string
          failed?: number
          id?: string
          passed?: number
          pending?: number
          run_at?: string
          run_by?: string | null
          total_checks?: number
        }
        Relationships: []
      }
      readiness_assessments: {
        Row: {
          ai_gap_analysis: string | null
          answers: NonNullable<Json>
          completed_at: string | null
          created_at: string
          id: string
          max_score: number | null
          scores: NonNullable<Json>
          session_id: string | null
          total_score: number | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_gap_analysis?: string | null
          answers?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          id?: string
          max_score?: number | null
          scores?: NonNullable<Json>
          session_id?: string | null
          total_score?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ai_gap_analysis?: string | null
          answers?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          id?: string
          max_score?: number | null
          scores?: NonNullable<Json>
          session_id?: string | null
          total_score?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      readiness_questions: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          options: NonNullable<Json>
          question: string
          sort_order: number
          updated_at: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          id: string
          is_active?: boolean
          options?: NonNullable<Json>
          question: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          options?: NonNullable<Json>
          question?: string
          sort_order?: number
          updated_at?: string
          weight?: number
        }
        Relationships: []
      }
      recital_translations: {
        Row: {
          content: string
          created_at: string | null
          id: string
          is_published: boolean | null
          language_code: string
          recital_id: number
          reviewed_at: string | null
          reviewed_by: string | null
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code: string
          recital_id: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code?: string
          recital_id?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recital_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "recital_translations_recital_id_fkey"
            columns: ["recital_id"]
            isOneToOne: false
            referencedRelation: "recitals"
            referencedColumns: ["id"]
          },
        ]
      }
      recitals: {
        Row: {
          content: string
          created_at: string
          id: number
          recital_number: number
          related_articles: number[] | null
          stakeholder_tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: number
          recital_number: number
          related_articles?: number[] | null
          stakeholder_tags?: string[] | null
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: number
          recital_number?: number
          related_articles?: number[] | null
          stakeholder_tags?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      resource_downloads: {
        Row: {
          downloaded_at: string | null
          email: string
          id: string
          resource_id: string | null
          subscriber_id: string | null
        }
        ComputedFields: never
        Insert: {
          downloaded_at?: string | null
          email: string
          id?: string
          resource_id?: string | null
          subscriber_id?: string | null
        }
        Update: {
          downloaded_at?: string | null
          email?: string
          id?: string
          resource_id?: string | null
          subscriber_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "resource_downloads_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "downloadable_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_downloads_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "newsletter_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          can_create: boolean
          can_delete: boolean
          can_edit: boolean
          can_publish: boolean
          content_type: string
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          can_create?: boolean
          can_delete?: boolean
          can_edit?: boolean
          can_publish?: boolean
          content_type: string
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Update: {
          can_create?: boolean
          can_delete?: boolean
          can_edit?: boolean
          can_publish?: boolean
          content_type?: string
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Relationships: []
      }
      search_query_counts: {
        Row: {
          last_searched_at: string
          query: string
          search_count: number
        }
        ComputedFields: never
        Insert: {
          last_searched_at?: string
          query: string
          search_count?: number
        }
        Update: {
          last_searched_at?: string
          query?: string
          search_count?: number
        }
        Relationships: []
      }
      section_translations: {
        Row: {
          created_at: string | null
          id: string
          is_published: boolean | null
          language_code: string
          reviewed_at: string | null
          reviewed_by: string | null
          section_id: number
          title: string
          translated_by: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          section_id: number
          title: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_published?: boolean | null
          language_code?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          section_id?: number
          title?: string
          translated_by?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "section_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "section_translations_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sections"
            referencedColumns: ["id"]
          },
        ]
      }
      sections: {
        Row: {
          chapter_id: number
          created_at: string
          id: number
          section_number: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chapter_id: number
          created_at?: string
          id?: number
          section_number: number
          title: string
          updated_at?: string
        }
        Update: {
          chapter_id?: number
          created_at?: string
          id?: number
          section_number?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sections_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_keyword_rankings: {
        Row: {
          competition: number | null
          cpc: number | null
          created_at: string
          database: string
          difficulty: number | null
          id: string
          keyword: string
          last_refreshed_at: string | null
          notes: string | null
          our_position: number | null
          our_url: string | null
          search_volume: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          competition?: number | null
          cpc?: number | null
          created_at?: string
          database?: string
          difficulty?: number | null
          id?: string
          keyword: string
          last_refreshed_at?: string | null
          notes?: string | null
          our_position?: number | null
          our_url?: string | null
          search_volume?: number | null
          updated_at?: string
        }
        Update: {
          competition?: number | null
          cpc?: number | null
          created_at?: string
          database?: string
          difficulty?: number | null
          id?: string
          keyword?: string
          last_refreshed_at?: string | null
          notes?: string | null
          our_position?: number | null
          our_url?: string | null
          search_volume?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      seo_serp_snapshots: {
        Row: {
          captured_at: string
          domain: string
          id: string
          keyword_id: string
          position: number
          url: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          domain: string
          id?: string
          keyword_id: string
          position: number
          url: string
        }
        Update: {
          captured_at?: string
          domain?: string
          id?: string
          keyword_id?: string
          position?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_serp_snapshots_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "seo_keyword_rankings"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_settings: {
        Row: {
          canonical_url: string | null
          created_at: string | null
          custom_structured_data: Json | null
          id: string
          meta_description: string | null
          meta_keywords: string[] | null
          nofollow: boolean | null
          noindex: boolean | null
          og_description: string | null
          og_image_url: string | null
          og_title: string | null
          page_path: string
          page_title: string | null
          structured_data_type: string | null
          twitter_card_type: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          canonical_url?: string | null
          created_at?: string | null
          custom_structured_data?: Json | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string[] | null
          nofollow?: boolean | null
          noindex?: boolean | null
          og_description?: string | null
          og_image_url?: string | null
          og_title?: string | null
          page_path: string
          page_title?: string | null
          structured_data_type?: string | null
          twitter_card_type?: string | null
          updated_at?: string | null
        }
        Update: {
          canonical_url?: string | null
          created_at?: string | null
          custom_structured_data?: Json | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string[] | null
          nofollow?: boolean | null
          noindex?: boolean | null
          og_description?: string | null
          og_image_url?: string | null
          og_title?: string | null
          page_path?: string
          page_title?: string | null
          structured_data_type?: string | null
          twitter_card_type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      shared_annotations: {
        Row: {
          annotation_id: string
          id: string
          shared_at: string
          shared_by: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          annotation_id: string
          id?: string
          shared_at?: string
          shared_by: string
          team_id: string
        }
        Update: {
          annotation_id?: string
          id?: string
          shared_at?: string
          shared_by?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_annotations_annotation_id_fkey"
            columns: ["annotation_id"]
            isOneToOne: false
            referencedRelation: "annotations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shared_annotations_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_bookmarks: {
        Row: {
          content_id: string
          content_type: string
          id: string
          shared_at: string
          shared_by: string
          team_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_type: string
          id?: string
          shared_at?: string
          shared_by: string
          team_id: string
          title: string
        }
        Update: {
          content_id?: string
          content_type?: string
          id?: string
          shared_at?: string
          shared_by?: string
          team_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_bookmarks_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_notes: {
        Row: {
          id: string
          note_id: string
          shared_at: string
          shared_by: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          note_id: string
          shared_at?: string
          shared_by: string
          team_id: string
        }
        Update: {
          id?: string
          note_id?: string
          shared_at?: string
          shared_by?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_notes_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "user_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shared_notes_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      sidebar_items: {
        Row: {
          created_at: string
          feature_flag_id: string | null
          icon_name: string
          id: string
          is_visible: boolean
          label: string
          mobile_sort_order: number
          open_external: boolean
          path: string
          requires_auth: boolean
          section: string
          show_in_kids_mode: boolean
          show_in_mobile_nav: boolean
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feature_flag_id?: string | null
          icon_name?: string
          id?: string
          is_visible?: boolean
          label: string
          mobile_sort_order?: number
          open_external?: boolean
          path: string
          requires_auth?: boolean
          section?: string
          show_in_kids_mode?: boolean
          show_in_mobile_nav?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          feature_flag_id?: string | null
          icon_name?: string
          id?: string
          is_visible?: boolean
          label?: string
          mobile_sort_order?: number
          open_external?: boolean
          path?: string
          requires_auth?: boolean
          section?: string
          show_in_kids_mode?: boolean
          show_in_mobile_nav?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sidebar_items_feature_flag_id_fkey"
            columns: ["feature_flag_id"]
            isOneToOne: false
            referencedRelation: "feature_flags"
            referencedColumns: ["id"]
          },
        ]
      }
      site_disclaimers: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          message: string
          placement: string[]
          title: string
          updated_at: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          is_active?: boolean
          message: string
          placement?: string[]
          title: string
          updated_at?: string
          variant?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          message?: string
          placement?: string[]
          title?: string
          updated_at?: string
          variant?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          ai_model: string
          id: string
          maintenance_message: string | null
          maintenance_mode: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ai_model?: string
          id?: string
          maintenance_message?: string | null
          maintenance_mode?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ai_model?: string
          id?: string
          maintenance_message?: string | null
          maintenance_mode?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      study_progress: {
        Row: {
          content_id: string
          content_type: string
          created_at: string
          id: string
          last_studied_at: string
          review_count: number
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_type: string
          created_at?: string
          id?: string
          last_studied_at?: string
          review_count?: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string
          id?: string
          last_studied_at?: string
          review_count?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      team_activity: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
          team_id: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_activity_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_memberships: {
        Row: {
          id: string
          joined_at: string
          role: Database["public"]["Enums"]["team_role"]
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["team_role"]
          team_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["team_role"]
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_memberships_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          avatar_url: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      toolkit_profiles: {
        Row: {
          ai_summary: string | null
          answers: NonNullable<Json>
          completed_at: string | null
          created_at: string
          id: string
          organization_size: string | null
          profile_type: string | null
          session_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_summary?: string | null
          answers?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          id?: string
          organization_size?: string | null
          profile_type?: string | null
          session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ai_summary?: string | null
          answers?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          id?: string
          organization_size?: string | null
          profile_type?: string | null
          session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      toolkit_questions: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          options: NonNullable<Json>
          question: string
          question_type: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id: string
          is_active?: boolean
          options?: NonNullable<Json>
          question: string
          question_type?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          options?: NonNullable<Json>
          question?: string
          question_type?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      toolkit_recommendations: {
        Row: {
          created_at: string
          description: string
          id: string
          is_active: boolean
          organization_size: string | null
          priority: number
          profile_type: string
          resource_reference: string | null
          resource_type: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          is_active?: boolean
          organization_size?: string | null
          priority?: number
          profile_type: string
          resource_reference?: string | null
          resource_type?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          organization_size?: string | null
          priority?: number
          profile_type?: string
          resource_reference?: string | null
          resource_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      topic_article_index: {
        Row: {
          article_numbers: number[]
          category: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          recital_numbers: number[]
          sort_order: number
          stakeholder_type: string
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          article_numbers?: number[]
          category: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          recital_numbers?: number[]
          sort_order?: number
          stakeholder_type: string
          topic: string
          updated_at?: string
        }
        Update: {
          article_numbers?: number[]
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          recital_numbers?: number[]
          sort_order?: number
          stakeholder_type?: string
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      translation_import_history: {
        Row: {
          annexes_parsed: number
          articles_imported: number
          articles_parsed: number
          created_at: string
          created_by: string | null
          definitions_parsed: number
          error_message: string | null
          footnotes_parsed: number
          id: string
          language_code: string
          pattern_id: string | null
          recitals_imported: number
          recitals_parsed: number
          source_type: string
          source_url: string | null
          success: boolean
        }
        ComputedFields: never
        Insert: {
          annexes_parsed?: number
          articles_imported?: number
          articles_parsed?: number
          created_at?: string
          created_by?: string | null
          definitions_parsed?: number
          error_message?: string | null
          footnotes_parsed?: number
          id?: string
          language_code: string
          pattern_id?: string | null
          recitals_imported?: number
          recitals_parsed?: number
          source_type: string
          source_url?: string | null
          success?: boolean
        }
        Update: {
          annexes_parsed?: number
          articles_imported?: number
          articles_parsed?: number
          created_at?: string
          created_by?: string | null
          definitions_parsed?: number
          error_message?: string | null
          footnotes_parsed?: number
          id?: string
          language_code?: string
          pattern_id?: string | null
          recitals_imported?: number
          recitals_parsed?: number
          source_type?: string
          source_url?: string | null
          success?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "translation_import_history_pattern_id_fkey"
            columns: ["pattern_id"]
            isOneToOne: false
            referencedRelation: "parsing_patterns"
            referencedColumns: ["id"]
          },
        ]
      }
      translation_import_logs: {
        Row: {
          annexes_count: number | null
          articles_count: number | null
          content_length: number | null
          created_at: string
          definitions_count: number | null
          error_message: string | null
          footnotes_count: number | null
          id: string
          import_type: string | null
          language_code: string
          parser_detected_language: string | null
          recitals_count: number | null
          source_url: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          annexes_count?: number | null
          articles_count?: number | null
          content_length?: number | null
          created_at?: string
          definitions_count?: number | null
          error_message?: string | null
          footnotes_count?: number | null
          id?: string
          import_type?: string | null
          language_code: string
          parser_detected_language?: string | null
          recitals_count?: number | null
          source_url?: string | null
          status?: string
        }
        Update: {
          annexes_count?: number | null
          articles_count?: number | null
          content_length?: number | null
          created_at?: string
          definitions_count?: number | null
          error_message?: string | null
          footnotes_count?: number | null
          id?: string
          import_type?: string | null
          language_code?: string
          parser_detected_language?: string | null
          recitals_count?: number | null
          source_url?: string | null
          status?: string
        }
        Relationships: []
      }
      translation_jobs: {
        Row: {
          completed_at: string | null
          created_at: string
          error_message: string | null
          external_reference: string | null
          id: string
          metadata: Json | null
          requested_by: string | null
          source_language: string
          source_text: string
          status: string
          target_field: string | null
          target_id: string | null
          target_language: string
          target_type: string
          translated_text: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          external_reference?: string | null
          id?: string
          metadata?: Json | null
          requested_by?: string | null
          source_language: string
          source_text: string
          status?: string
          target_field?: string | null
          target_id?: string | null
          target_language: string
          target_type?: string
          translated_text?: string | null
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          external_reference?: string | null
          id?: string
          metadata?: Json | null
          requested_by?: string | null
          source_language?: string
          source_text?: string
          status?: string
          target_field?: string | null
          target_id?: string | null
          target_language?: string
          target_type?: string
          translated_text?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ui_translations: {
        Row: {
          context: string | null
          created_at: string | null
          id: string
          is_ai_generated: boolean | null
          key: string
          language_code: string
          updated_at: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          context?: string | null
          created_at?: string | null
          id?: string
          is_ai_generated?: boolean | null
          key: string
          language_code: string
          updated_at?: string | null
          value: string
        }
        Update: {
          context?: string | null
          created_at?: string | null
          id?: string
          is_ai_generated?: boolean | null
          key?: string
          language_code?: string
          updated_at?: string | null
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "ui_translations_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          id: string
          progress: number | null
          unlocked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          id?: string
          progress?: number | null
          unlocked_at?: string | null
          user_id: string
        }
        Update: {
          achievement_id?: string
          id?: string
          progress?: number | null
          unlocked_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_country_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          country_code: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          country_code: string
          id?: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          country_code?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_invitations: {
        Row: {
          created_at: string
          email: string
          error_message: string | null
          id: string
          invited_by: string | null
          role: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          error_message?: string | null
          id?: string
          invited_by?: string | null
          role: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          error_message?: string | null
          id?: string
          invited_by?: string | null
          role?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_language_preferences: {
        Row: {
          created_at: string | null
          id: string
          language_code: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          language_code: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          language_code?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_language_preferences_language_code_fkey"
            columns: ["language_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      user_mfa_preferences: {
        Row: {
          created_at: string
          email_otp_code: string | null
          email_otp_enabled: boolean | null
          email_otp_expires_at: string | null
          id: string
          preferred_method: string | null
          reminder_dismissed_at: string | null
          reminder_snooze_until: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_otp_code?: string | null
          email_otp_enabled?: boolean | null
          email_otp_expires_at?: string | null
          id?: string
          preferred_method?: string | null
          reminder_dismissed_at?: string | null
          reminder_snooze_until?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_otp_code?: string | null
          email_otp_enabled?: boolean | null
          email_otp_expires_at?: string | null
          id?: string
          preferred_method?: string | null
          reminder_dismissed_at?: string | null
          reminder_snooze_until?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_notes: {
        Row: {
          content: string
          created_at: string
          id: string
          is_pinned: boolean
          related_content: Json | null
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          related_content?: Json | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          related_content?: Json | null
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      leaderboard_contributions_public: {
        Row: {
          category: string | null
          contributor_hash: string | null
          country_code: string | null
          country_name: string | null
          created_at: string | null
          id: string | null
          points: number | null
          source_detail: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          contributor_hash?: string | null
          country_code?: string | null
          country_name?: string | null
          created_at?: string | null
          id?: string | null
          points?: number | null
          source_detail?: string | null
        }
        Update: {
          category?: string | null
          contributor_hash?: string | null
          country_code?: string | null
          country_name?: string | null
          created_at?: string | null
          id?: string | null
          points?: number | null
          source_detail?: string | null
        }
        Relationships: []
      }
      site_settings_public: {
        Row: {
          ai_model: string | null
          id: string | null
          maintenance_message: string | null
          maintenance_mode: boolean | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ai_model?: string | null
          id?: string | null
          maintenance_message?: string | null
          maintenance_mode?: boolean | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          ai_model?: string | null
          id?: string | null
          maintenance_message?: string | null
          maintenance_mode?: boolean | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      close_expired_feedback_periods: {
        Args: Record<PropertyKey, never>
        Returns: {
          act_id: string
          newly_closed: boolean
        }[]
      }
      consume_mfa_email_challenge: {
        Args: {
          _code_hash: string
          _purpose: string
          _session_id: string
          _user_id: string
        }
        Returns: string
      }
      feedback_period_end: { Args: { deadline: string }; Returns: string }
      has_permission: {
        Args: { _action: string; _content_type: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_team_role: {
        Args: {
          _roles: Database["public"]["Enums"]["team_role"][]
          _team_id: string
          _user_id: string
        }
        Returns: boolean
      }
      is_admin_or_editor: { Args: { _user_id: string }; Returns: boolean }
      is_assigned_to_country: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      is_mfa_session_verified: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_note_owner: {
        Args: { _note_id: string; _user_id: string }
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
      is_team_member: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      issue_mfa_email_challenge: {
        Args: {
          _code_hash: string
          _purpose: string
          _session_id: string
          _user_id: string
        }
        Returns: number
      }
      publish_implementation_candidate: {
        Args: { automatic?: boolean; candidate_id: string }
        Returns: string
      }
      record_search_query: { Args: { _query: string }; Returns: undefined }
      sync_committee_meetings: {
        Args: { _scraped_at: string; _updates: Json }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "editor" | "super_admin"
      authority_status: "active" | "pending" | "planned" | "inactive"
      authority_type: "digital_health_authority" | "health_data_access_body"
      evidence_type: "document" | "link" | "note"
      obligation_category: "primary_use" | "secondary_use" | "general"
      obligation_status: "not_started" | "in_progress" | "partial" | "completed"
      team_role: "owner" | "admin" | "member" | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "editor", "super_admin"],
      authority_status: ["active", "pending", "planned", "inactive"],
      authority_type: ["digital_health_authority", "health_data_access_body"],
      evidence_type: ["document", "link", "note"],
      obligation_category: ["primary_use", "secondary_use", "general"],
      obligation_status: ["not_started", "in_progress", "partial", "completed"],
      team_role: ["owner", "admin", "member", "viewer"],
    },
  },
} as const
