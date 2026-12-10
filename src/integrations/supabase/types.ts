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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_logs: {
        Row: {
          action: string
          created_at: string
          details: string | null
          entity: string
          id: string
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: string | null
          entity: string
          id?: string
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: string | null
          entity?: string
          id?: string
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      availability_slots: {
        Row: {
          blocked: boolean
          booked_count: number
          capacity: number
          created_at: string
          ends_at: string
          id: string
          notes: string | null
          service: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          booked_count?: number
          capacity?: number
          created_at?: string
          ends_at: string
          id?: string
          notes?: string | null
          service: string
          starts_at: string
        }
        Update: {
          blocked?: boolean
          booked_count?: number
          capacity?: number
          created_at?: string
          ends_at?: string
          id?: string
          notes?: string | null
          service?: string
          starts_at?: string
        }
        Relationships: []
      }
      board_members: {
        Row: {
          created_at: string
          id: string
          name: string
          photo_url: string | null
          position: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          photo_url?: string | null
          position: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          photo_url?: string | null
          position?: string
          sort_order?: number
        }
        Relationships: []
      }
      bookings: {
        Row: {
          code: string
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          purpose: string | null
          registration: string
          slot_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          purpose?: string | null
          registration: string
          slot_id: string
          status?: string
        }
        Update: {
          code?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          purpose?: string | null
          registration?: string
          slot_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "availability_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          created_at: string
          email: string
          event_id: string
          id: string
          name: string
          phone: string | null
          registration: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          event_id: string
          id?: string
          name: string
          phone?: string | null
          registration: string
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          event_id?: string
          id?: string
          name?: string
          phone?: string | null
          registration?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          certificate_info: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          edition: string | null
          ends_at: string | null
          gallery: NonNullable<Json>
          id: string
          kind: string
          location: string | null
          published: boolean
          registered_count: number
          registration_deadline: string | null
          registrations_open: boolean
          schedule: NonNullable<Json>
          speaker: string | null
          speakers: NonNullable<Json>
          sponsors: NonNullable<Json>
          starts_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          certificate_info?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          edition?: string | null
          ends_at?: string | null
          gallery?: NonNullable<Json>
          id?: string
          kind?: string
          location?: string | null
          published?: boolean
          registered_count?: number
          registration_deadline?: string | null
          registrations_open?: boolean
          schedule?: NonNullable<Json>
          speaker?: string | null
          speakers?: NonNullable<Json>
          sponsors?: NonNullable<Json>
          starts_at?: string | null
          title: string
        }
        Update: {
          capacity?: number | null
          certificate_info?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          edition?: string | null
          ends_at?: string | null
          gallery?: NonNullable<Json>
          id?: string
          kind?: string
          location?: string | null
          published?: boolean
          registered_count?: number
          registration_deadline?: string | null
          registrations_open?: boolean
          schedule?: NonNullable<Json>
          speaker?: string | null
          speakers?: NonNullable<Json>
          sponsors?: NonNullable<Json>
          starts_at?: string | null
          title?: string
        }
        Relationships: []
      }
      league_applications: {
        Row: {
          created_at: string
          email: string
          id: string
          league_id: string
          motivation: string | null
          name: string
          phone: string | null
          registration: string
          semester: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          league_id: string
          motivation?: string | null
          name: string
          phone?: string | null
          registration: string
          semester?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          league_id?: string
          motivation?: string | null
          name?: string
          phone?: string | null
          registration?: string
          semester?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_applications_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      leagues: {
        Row: {
          area: string | null
          created_at: string
          description: string | null
          edital_url: string | null
          id: string
          logo_url: string | null
          members: string | null
          name: string
          objectives: string | null
          published: boolean
          registrations_open: boolean
          selection_info: string | null
          vacancies: number | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          created_at?: string
          description?: string | null
          edital_url?: string | null
          id?: string
          logo_url?: string | null
          members?: string | null
          name: string
          objectives?: string | null
          published?: boolean
          registrations_open?: boolean
          selection_info?: string | null
          vacancies?: number | null
        }
        Update: {
          area?: string | null
          created_at?: string
          description?: string | null
          edital_url?: string | null
          id?: string
          logo_url?: string | null
          members?: string | null
          name?: string
          objectives?: string | null
          published?: boolean
          registrations_open?: boolean
          selection_info?: string | null
          vacancies?: number | null
        }
        Relationships: []
      }
      loans: {
        Row: {
          created_at: string
          due_date: string | null
          email: string
          id: string
          material_id: string
          name: string
          notes: string | null
          phone: string | null
          picked_up_at: string | null
          quantity: number
          registration: string
          returned_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_date?: string | null
          email: string
          id?: string
          material_id: string
          name: string
          notes?: string | null
          phone?: string | null
          picked_up_at?: string | null
          quantity?: number
          registration: string
          returned_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          due_date?: string | null
          email?: string
          id?: string
          material_id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          picked_up_at?: string | null
          quantity?: number
          registration?: string
          returned_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "loans_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
        ]
      }
      material_categories: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      materials: {
        Row: {
          category_id: string | null
          conditions: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          photo_url: string | null
          quantity_available: number
          quantity_total: number
          unavailable: boolean
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          conditions?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          photo_url?: string | null
          quantity_available?: number
          quantity_total?: number
          unavailable?: boolean
        }
        Update: {
          category_id?: string | null
          conditions?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          photo_url?: string | null
          quantity_available?: number
          quantity_total?: number
          unavailable?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "materials_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "material_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          attachment_url: string | null
          body: string | null
          category: string
          created_at: string
          deadline: string | null
          id: string
          image_url: string | null
          link_url: string | null
          published: boolean
          published_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          body?: string | null
          category?: string
          created_at?: string
          deadline?: string | null
          id?: string
          image_url?: string | null
          link_url?: string | null
          published?: boolean
          published_at?: string
          title: string
        }
        Update: {
          attachment_url?: string | null
          body?: string | null
          category?: string
          created_at?: string
          deadline?: string | null
          id?: string
          image_url?: string | null
          link_url?: string | null
          published?: boolean
          published_at?: string
          title?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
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
      [_ in never]: never
    }
    Functions: {
      cancel_booking: {
        Args: { _code: string; _email: string }
        Returns: undefined
      }
      dashboard_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      grant_role_by_email: {
        Args: { _email: string; _role: Database["public"]["Enums"]["app_role"] }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      list_staff: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          role: Database["public"]["Enums"]["app_role"]
          role_id: string
          user_id: string
        }[]
      }
      my_bookings: {
        Args: { _email: string; _registration: string }
        Returns: {
          code: string
          created_at: string
          ends_at: string
          service: string
          starts_at: string
          status: string
        }[]
      }
      submit_booking: {
        Args: {
          _email: string
          _name: string
          _phone: string
          _purpose: string
          _registration: string
          _slot_id: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "editor"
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
      app_role: ["admin", "editor"],
    },
  },
} as const
