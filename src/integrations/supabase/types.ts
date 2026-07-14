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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          boat_length: number | null
          boat_type: string | null
          budget: number | null
          charter_id: string | null
          charter_trip_id: number | null
          created_at: string | null
          end_date: string | null
          ending_marina: string | null
          expiry_date: string | null
          expiry_email_status: string | null
          guest_contact_info: string | null
          guests: number | null
          id: string
          optional_note: string | null
          skipper_id: string | null
          start_date: string | null
          starting_marina: string | null
          status: Database["public"]["Enums"]["booking_status"] | null
          trip_id: string | null
          updated_at: string | null
          vessel_name: string | null
        }
        Insert: {
          boat_length?: number | null
          boat_type?: string | null
          budget?: number | null
          charter_id?: string | null
          charter_trip_id?: number | null
          created_at?: string | null
          end_date?: string | null
          ending_marina?: string | null
          expiry_date?: string | null
          expiry_email_status?: string | null
          guest_contact_info?: string | null
          guests?: number | null
          id?: string
          optional_note?: string | null
          skipper_id?: string | null
          start_date?: string | null
          starting_marina?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          trip_id?: string | null
          updated_at?: string | null
          vessel_name?: string | null
        }
        Update: {
          boat_length?: number | null
          boat_type?: string | null
          budget?: number | null
          charter_id?: string | null
          charter_trip_id?: number | null
          created_at?: string | null
          end_date?: string | null
          ending_marina?: string | null
          expiry_date?: string | null
          expiry_email_status?: string | null
          guest_contact_info?: string | null
          guests?: number | null
          id?: string
          optional_note?: string | null
          skipper_id?: string | null
          start_date?: string | null
          starting_marina?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          trip_id?: string | null
          updated_at?: string | null
          vessel_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_charter_id_fkey"
            columns: ["charter_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_charter_trip_id_fkey"
            columns: ["charter_trip_id"]
            isOneToOne: false
            referencedRelation: "charter_trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_skipper_id_fkey"
            columns: ["skipper_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      charter_info: {
        Row: {
          BURA_ID: string
          company_name: string | null
          fleet_size: number | null
          headquarters: string | null
          home_marina: string | null
          id: string
          oib: string | null
          other_marinas: string[] | null
          phone_numbers: string[] | null
        }
        Insert: {
          BURA_ID: string
          company_name?: string | null
          fleet_size?: number | null
          headquarters?: string | null
          home_marina?: string | null
          id?: string
          oib?: string | null
          other_marinas?: string[] | null
          phone_numbers?: string[] | null
        }
        Update: {
          BURA_ID?: string
          company_name?: string | null
          fleet_size?: number | null
          headquarters?: string | null
          home_marina?: string | null
          id?: string
          oib?: string | null
          other_marinas?: string[] | null
          phone_numbers?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "charter_info_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      charter_trip_search_filters: {
        Row: {
          charter_id: string
          charter_trip_id: number
          created_at: string
          filters: Json | null
          updated_at: string
        }
        Insert: {
          charter_id: string
          charter_trip_id: number
          created_at?: string
          filters?: Json | null
          updated_at?: string
        }
        Update: {
          charter_id?: string
          charter_trip_id?: number
          created_at?: string
          filters?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "charter_trip_search_filters_charter_id_fkey"
            columns: ["charter_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charter_trip_search_filters_charter_trip_id_fkey"
            columns: ["charter_trip_id"]
            isOneToOne: true
            referencedRelation: "charter_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      charter_trips: {
        Row: {
          boat_type: string | null
          budget: number | null
          charter_id: string
          created_at: string
          description: string | null
          dismissed_warning_ids: string[] | null
          end_date: string | null
          end_marina: string | null
          guests: number | null
          id: number
          start_date: string | null
          start_marina: string | null
          vessel_name: string | null
        }
        Insert: {
          boat_type?: string | null
          budget?: number | null
          charter_id: string
          created_at?: string
          description?: string | null
          dismissed_warning_ids?: string[] | null
          end_date?: string | null
          end_marina?: string | null
          guests?: number | null
          id?: number
          start_date?: string | null
          start_marina?: string | null
          vessel_name?: string | null
        }
        Update: {
          boat_type?: string | null
          budget?: number | null
          charter_id?: string
          created_at?: string
          description?: string | null
          dismissed_warning_ids?: string[] | null
          end_date?: string | null
          end_marina?: string | null
          guests?: number | null
          id?: number
          start_date?: string | null
          start_marina?: string | null
          vessel_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "charter_trips_charter_id_fkey"
            columns: ["charter_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_forms: {
        Row: {
          comfort_level: number | null
          created_at: string
          dietary_restrictions: string[] | null
          end_date: string | null
          guest_email: string | null
          guest_name: string | null
          guest_phone: string | null
          has_pets: boolean | null
          id: string
          kids_count: number | null
          name: string
          party_size: number | null
          preferred_activities: string[] | null
          preferred_languages: string[] | null
          public_link_id: string
          sailing_experience: string | null
          special_requests: string | null
          start_date: string | null
          status: boolean
          trip_purpose: string | null
          user_id: string | null
        }
        Insert: {
          comfort_level?: number | null
          created_at?: string
          dietary_restrictions?: string[] | null
          end_date?: string | null
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          has_pets?: boolean | null
          id?: string
          kids_count?: number | null
          name: string
          party_size?: number | null
          preferred_activities?: string[] | null
          preferred_languages?: string[] | null
          public_link_id: string
          sailing_experience?: string | null
          special_requests?: string | null
          start_date?: string | null
          status?: boolean
          trip_purpose?: string | null
          user_id?: string | null
        }
        Update: {
          comfort_level?: number | null
          created_at?: string
          dietary_restrictions?: string[] | null
          end_date?: string | null
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          has_pets?: boolean | null
          id?: string
          kids_count?: number | null
          name?: string
          party_size?: number | null
          preferred_activities?: string[] | null
          preferred_languages?: string[] | null
          public_link_id?: string
          sailing_experience?: string | null
          special_requests?: string | null
          start_date?: string | null
          status?: boolean
          trip_purpose?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guest_forms_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      logbook_data: {
        Row: {
          booking: boolean
          end_date: string
          ending_marina: string
          id: number
          skipper_id: string
          start_date: string
          starting_marina: string
          trip_name: string
          vessel_length: number
          vessel_name: string
          vessel_type: Database["public"]["Enums"]["vessel_type"]
        }
        Insert: {
          booking?: boolean
          end_date: string
          ending_marina: string
          id?: number
          skipper_id?: string
          start_date: string
          starting_marina: string
          trip_name: string
          vessel_length: number
          vessel_name: string
          vessel_type: Database["public"]["Enums"]["vessel_type"]
        }
        Update: {
          booking?: boolean
          end_date?: string
          ending_marina?: string
          id?: number
          skipper_id?: string
          start_date?: string
          starting_marina?: string
          trip_name?: string
          vessel_length?: number
          vessel_name?: string
          vessel_type?: Database["public"]["Enums"]["vessel_type"]
        }
        Relationships: [
          {
            foreignKeyName: "logbook_data_skipper_id_fkey"
            columns: ["skipper_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          broadcast: boolean | null
          from_user_id: string
          id: string
          message: string
          read: Json
          sent_at: string
          to_user_id: string | null
        }
        Insert: {
          broadcast?: boolean | null
          from_user_id: string
          id?: string
          message: string
          read?: Json
          sent_at?: string
          to_user_id?: string | null
        }
        Update: {
          broadcast?: boolean | null
          from_user_id?: string
          id?: string
          message?: string
          read?: Json
          sent_at?: string
          to_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_from_user_id_fkey"
            columns: ["from_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_to_user_id_fkey"
            columns: ["to_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_codes: {
        Row: {
          active: boolean | null
          code: string
          created_at: string | null
          promoter_name: string
        }
        Insert: {
          active?: boolean | null
          code: string
          created_at?: string | null
          promoter_name: string
        }
        Update: {
          active?: boolean | null
          code?: string
          created_at?: string | null
          promoter_name?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          booking_id: string
          charter_id: string
          created_at: string
          id: string
          rating: number
          review: string | null
          skipper_id: string
        }
        Insert: {
          booking_id: string
          charter_id: string
          created_at?: string
          id?: string
          rating: number
          review?: string | null
          skipper_id: string
        }
        Update: {
          booking_id?: string
          charter_id?: string
          created_at?: string
          id?: string
          rating?: number
          review?: string | null
          skipper_id?: string
        }
        Relationships: []
      }
      routes: {
        Row: {
          distance: number
          end_date: string
          end_port: string
          engine_hours: number
          id: number
          notes: string | null
          start_date: string
          start_port: string
          trip_id: number
          weather: string
        }
        Insert: {
          distance: number
          end_date: string
          end_port: string
          engine_hours: number
          id?: number
          notes?: string | null
          start_date: string
          start_port: string
          trip_id: number
          weather: string
        }
        Update: {
          distance?: number
          end_date?: string
          end_port?: string
          engine_hours?: number
          id?: number
          notes?: string | null
          start_date?: string
          start_port?: string
          trip_id?: number
          weather?: string
        }
        Relationships: [
          {
            foreignKeyName: "routes_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "logbook_data"
            referencedColumns: ["id"]
          },
        ]
      }
      skipper_info: {
        Row: {
          available_dates: string[] | null
          bank_name: string | null
          booking_partners: string[] | null
          BURA_ID: string
          city: string | null
          city_of_birth: string | null
          company_name: string | null
          country_of_birth: string | null
          country_of_residence: string | null
          education_level: string | null
          educational_certifications: string | null
          iban: string | null
          id: string
          insurance: boolean | null
          insurance_expiry: string | null
          other_certifications: string | null
          other_licenses: string | null
          other_relevant_certificates: string[] | null
          passport_id_number: string | null
          phone_number: string | null
          preferences: Json
          previous_companies: string | null
          professional_bio: string | null
          profile_photo_path: string | null
          references: string | null
          roles: string[] | null
          skipper_license: string | null
          spoken_languages: string[]
          street_address: string | null
          swift: string | null
          tax_id: string | null
          teaching_experience: boolean
          unavailable_dates: string[] | null
          vat_percentage: string | null
          vessel_experience: string[] | null
          whatsapp_number: string | null
          work_locations: string[]
          years_experience: string | null
        }
        Insert: {
          available_dates?: string[] | null
          bank_name?: string | null
          booking_partners?: string[] | null
          BURA_ID?: string
          city?: string | null
          city_of_birth?: string | null
          company_name?: string | null
          country_of_birth?: string | null
          country_of_residence?: string | null
          education_level?: string | null
          educational_certifications?: string | null
          iban?: string | null
          id?: string
          insurance?: boolean | null
          insurance_expiry?: string | null
          other_certifications?: string | null
          other_licenses?: string | null
          other_relevant_certificates?: string[] | null
          passport_id_number?: string | null
          phone_number?: string | null
          preferences?: Json
          previous_companies?: string | null
          professional_bio?: string | null
          profile_photo_path?: string | null
          references?: string | null
          roles?: string[] | null
          skipper_license?: string | null
          spoken_languages?: string[]
          street_address?: string | null
          swift?: string | null
          tax_id?: string | null
          teaching_experience?: boolean
          unavailable_dates?: string[] | null
          vat_percentage?: string | null
          vessel_experience?: string[] | null
          whatsapp_number?: string | null
          work_locations?: string[]
          years_experience?: string | null
        }
        Update: {
          available_dates?: string[] | null
          bank_name?: string | null
          booking_partners?: string[] | null
          BURA_ID?: string
          city?: string | null
          city_of_birth?: string | null
          company_name?: string | null
          country_of_birth?: string | null
          country_of_residence?: string | null
          education_level?: string | null
          educational_certifications?: string | null
          iban?: string | null
          id?: string
          insurance?: boolean | null
          insurance_expiry?: string | null
          other_certifications?: string | null
          other_licenses?: string | null
          other_relevant_certificates?: string[] | null
          passport_id_number?: string | null
          phone_number?: string | null
          preferences?: Json
          previous_companies?: string | null
          professional_bio?: string | null
          profile_photo_path?: string | null
          references?: string | null
          roles?: string[] | null
          skipper_license?: string | null
          spoken_languages?: string[]
          street_address?: string | null
          swift?: string | null
          tax_id?: string | null
          teaching_experience?: boolean
          unavailable_dates?: string[] | null
          vat_percentage?: string | null
          vessel_experience?: string[] | null
          whatsapp_number?: string | null
          work_locations?: string[]
          years_experience?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "skipper_info_id_fkey"
            columns: ["id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      skipper_locations: {
        Row: {
          current_marina: string
          id: number
          last_updated: string
          next_arrival_date: string | null
          next_destination: string | null
          user_id: string
        }
        Insert: {
          current_marina: string
          id?: number
          last_updated?: string
          next_arrival_date?: string | null
          next_destination?: string | null
          user_id: string
        }
        Update: {
          current_marina?: string
          id?: number
          last_updated?: string
          next_arrival_date?: string | null
          next_destination?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skipper_locations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_customers: {
        Row: {
          created_at: string
          stripe_customer_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          stripe_customer_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          stripe_customer_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stripe_customers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          canceled_at: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          price_id: string
          source: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          price_id: string
          source?: string
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          price_id?: string
          source?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      tokens: {
        Row: {
          token: string
          user_id: string
        }
        Insert: {
          token?: string
          user_id: string
        }
        Update: {
          token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          booking_id: string | null
          charter_name: string | null
          coordinates: Json | null
          created_at: string | null
          end_date: string
          ending_marina: string
          id: string
          is_active: boolean | null
          location: string | null
          name: string
          price: number | null
          start_date: string
          starting_marina: string
          total_engine_hours: number | null
          total_nautical_miles: number | null
          updated_at: string | null
          user_id: string | null
          vessel_length: number
          vessel_name: string
          vessel_type: Database["public"]["Enums"]["vessel_type"]
        }
        Insert: {
          booking_id?: string | null
          charter_name?: string | null
          coordinates?: Json | null
          created_at?: string | null
          end_date: string
          ending_marina: string
          id?: string
          is_active?: boolean | null
          location?: string | null
          name: string
          price?: number | null
          start_date: string
          starting_marina: string
          total_engine_hours?: number | null
          total_nautical_miles?: number | null
          updated_at?: string | null
          user_id?: string | null
          vessel_length: number
          vessel_name: string
          vessel_type: Database["public"]["Enums"]["vessel_type"]
        }
        Update: {
          booking_id?: string | null
          charter_name?: string | null
          coordinates?: Json | null
          created_at?: string | null
          end_date?: string
          ending_marina?: string
          id?: string
          is_active?: boolean | null
          location?: string | null
          name?: string
          price?: number | null
          start_date?: string
          starting_marina?: string
          total_engine_hours?: number | null
          total_nautical_miles?: number | null
          updated_at?: string | null
          user_id?: string | null
          vessel_length?: number
          vessel_name?: string
          vessel_type?: Database["public"]["Enums"]["vessel_type"]
        }
        Relationships: []
      }
      users: {
        Row: {
          created_at: string | null
          email_notifications: boolean | null
          id: string
          name: string | null
          referred_by: string | null
          role: string | null
          updated_at: string | null
          verified: boolean
        }
        Insert: {
          created_at?: string | null
          email_notifications?: boolean | null
          id: string
          name?: string | null
          referred_by?: string | null
          role?: string | null
          updated_at?: string | null
          verified?: boolean
        }
        Update: {
          created_at?: string | null
          email_notifications?: boolean | null
          id?: string
          name?: string | null
          referred_by?: string | null
          role?: string | null
          updated_at?: string | null
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "users_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "referral_codes"
            referencedColumns: ["code"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_email: { Args: { user_id: string }; Returns: string }
    }
    Enums: {
      booking_status:
        | "pending"
        | "confirmed"
        | "completed"
        | "cancelled"
        | "declined"
      user_role: "skipper" | "charter" | "admin"
      vessel_type:
        | "Sailing Yacht"
        | "Catamaran"
        | "Motor Yacht"
        | "Power Catamaran"
        | "Superyacht"
        | "Gulet"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      booking_status: [
        "pending",
        "confirmed",
        "completed",
        "cancelled",
        "declined",
      ],
      user_role: ["skipper", "charter", "admin"],
      vessel_type: [
        "Sailing Yacht",
        "Catamaran",
        "Motor Yacht",
        "Power Catamaran",
        "Superyacht",
        "Gulet",
      ],
    },
  },
} as const
