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
      assets: {
        Row: {
          asset_type: string
          created_at: string
          created_by: string | null
          currency: string | null
          exchange: string | null
          id: string
          is_active: boolean | null
          is_custom: boolean | null
          name: string
          sector: string | null
          symbol: string
          updated_at: string
        }
        Insert: {
          asset_type: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          exchange?: string | null
          id?: string
          is_active?: boolean | null
          is_custom?: boolean | null
          name: string
          sector?: string | null
          symbol: string
          updated_at?: string
        }
        Update: {
          asset_type?: string
          created_at?: string
          created_by?: string | null
          currency?: string | null
          exchange?: string | null
          id?: string
          is_active?: boolean | null
          is_custom?: boolean | null
          name?: string
          sector?: string | null
          symbol?: string
          updated_at?: string
        }
        Relationships: []
      }
      billing_orders: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string
          days: number
          id: string
          payment_id: string | null
          status: string
          user_id: string
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string
          days: number
          id?: string
          payment_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string
          days?: number
          id?: string
          payment_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      billing_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          current_period_end: string | null
          event_at: string
          id: string
          status: string
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean
          current_period_end?: string | null
          event_at: string
          id: string
          status: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          current_period_end?: string | null
          event_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      budget_pockets: {
        Row: {
          auto_renew: boolean | null
          base_budget_amount: number
          budget_amount: number | null
          budget_type: string
          carried_over_amount: number
          color: string | null
          created_at: string
          current_amount: number | null
          cycle_end_date: string | null
          cycle_start_date: string | null
          cycle_type: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          is_featured: boolean
          is_template: boolean | null
          month_year: string | null
          name: string
          parent_pocket_id: string | null
          pocket_type: string
          recurring_rule: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          auto_renew?: boolean | null
          base_budget_amount?: number
          budget_amount?: number | null
          budget_type?: string
          carried_over_amount?: number
          color?: string | null
          created_at?: string
          current_amount?: number | null
          cycle_end_date?: string | null
          cycle_start_date?: string | null
          cycle_type?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean
          is_template?: boolean | null
          month_year?: string | null
          name: string
          parent_pocket_id?: string | null
          pocket_type?: string
          recurring_rule?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_renew?: boolean | null
          base_budget_amount?: number
          budget_amount?: number | null
          budget_type?: string
          carried_over_amount?: number
          color?: string | null
          created_at?: string
          current_amount?: number | null
          cycle_end_date?: string | null
          cycle_start_date?: string | null
          cycle_type?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean
          is_template?: boolean | null
          month_year?: string | null
          name?: string
          parent_pocket_id?: string | null
          pocket_type?: string
          recurring_rule?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_pockets_parent_pocket_id_fkey"
            columns: ["parent_pocket_id"]
            isOneToOne: false
            referencedRelation: "budget_pockets"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          category_group_id: string | null
          color: string | null
          created_at: string
          icon: string | null
          id: string
          is_default: boolean | null
          name: string
          type: string
          user_id: string | null
        }
        Insert: {
          category_group_id?: string | null
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_default?: boolean | null
          name: string
          type: string
          user_id?: string | null
        }
        Update: {
          category_group_id?: string | null
          color?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          is_default?: boolean | null
          name?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_category_group_id_fkey"
            columns: ["category_group_id"]
            isOneToOne: false
            referencedRelation: "category_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      category_groups: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_default: boolean | null
          name: string
          type: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_default?: boolean | null
          name: string
          type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_default?: boolean | null
          name?: string
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      credit_card_accounts: {
        Row: {
          account_name: string
          account_number: string | null
          apr: number
          card_type: string
          created_at: string
          credit_limit: number
          current_balance: number
          due_date: number
          id: string
          institution_name: string
          is_active: boolean | null
          minimum_payment: number
          notes: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          account_name: string
          account_number?: string | null
          apr?: number
          card_type?: string
          created_at?: string
          credit_limit?: number
          current_balance?: number
          due_date?: number
          id?: string
          institution_name: string
          is_active?: boolean | null
          minimum_payment?: number
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_name?: string
          account_number?: string | null
          apr?: number
          card_type?: string
          created_at?: string
          credit_limit?: number
          current_balance?: number
          due_date?: number
          id?: string
          institution_name?: string
          is_active?: boolean | null
          minimum_payment?: number
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      holdings: {
        Row: {
          asset_id: string
          average_cost: number
          created_at: string
          current_value: number | null
          id: string
          investment_account_id: string
          quantity: number
          updated_at: string
          user_id: string
        }
        Insert: {
          asset_id: string
          average_cost?: number
          created_at?: string
          current_value?: number | null
          id?: string
          investment_account_id: string
          quantity?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          asset_id?: string
          average_cost?: number
          created_at?: string
          current_value?: number | null
          id?: string
          investment_account_id?: string
          quantity?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "holdings_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "holdings_investment_account_id_fkey"
            columns: ["investment_account_id"]
            isOneToOne: false
            referencedRelation: "investment_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      investment_accounts: {
        Row: {
          account_name: string
          account_number: string | null
          account_type: string
          created_at: string
          id: string
          institution_name: string
          is_active: boolean | null
          notes: string | null
          total_value: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          account_name: string
          account_number?: string | null
          account_type: string
          created_at?: string
          id?: string
          institution_name: string
          is_active?: boolean | null
          notes?: string | null
          total_value?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_name?: string
          account_number?: string | null
          account_type?: string
          created_at?: string
          id?: string
          institution_name?: string
          is_active?: boolean | null
          notes?: string | null
          total_value?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      investment_transactions: {
        Row: {
          asset_id: string
          created_at: string
          fees: number | null
          id: string
          price_per_unit: number
          quantity: number
          transaction_id: string
          transaction_type: string
          updated_at: string
        }
        Insert: {
          asset_id: string
          created_at?: string
          fees?: number | null
          id?: string
          price_per_unit: number
          quantity: number
          transaction_id: string
          transaction_type: string
          updated_at?: string
        }
        Update: {
          asset_id?: string
          created_at?: string
          fees?: number | null
          id?: string
          price_per_unit?: number
          quantity?: number
          transaction_id?: string
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "investment_transactions_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investment_transactions_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      payees: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          currency: string | null
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      savings_accounts: {
        Row: {
          account_name: string
          account_number: string | null
          account_type: string
          created_at: string
          current_balance: number | null
          id: string
          institution_name: string
          interest_rate: number | null
          is_active: boolean | null
          notes: string | null
          routing_number: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          account_name: string
          account_number?: string | null
          account_type: string
          created_at?: string
          current_balance?: number | null
          id?: string
          institution_name: string
          interest_rate?: number | null
          is_active?: boolean | null
          notes?: string | null
          routing_number?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_name?: string
          account_number?: string | null
          account_type?: string
          created_at?: string
          current_balance?: number | null
          id?: string
          institution_name?: string
          interest_rate?: number | null
          is_active?: boolean | null
          notes?: string | null
          routing_number?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          ai_categorized: boolean | null
          ai_confidence: number | null
          amount: number
          category: string
          created_at: string
          credit_card_account_id: string | null
          description: string | null
          id: string
          investment_account_id: string | null
          is_recurring: boolean | null
          notes: string | null
          payee_id: string | null
          pocket_id: string | null
          recurring_frequency: string | null
          savings_account_id: string | null
          transaction_date: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_categorized?: boolean | null
          ai_confidence?: number | null
          amount: number
          category: string
          created_at?: string
          credit_card_account_id?: string | null
          description?: string | null
          id?: string
          investment_account_id?: string | null
          is_recurring?: boolean | null
          notes?: string | null
          payee_id?: string | null
          pocket_id?: string | null
          recurring_frequency?: string | null
          savings_account_id?: string | null
          transaction_date?: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_categorized?: boolean | null
          ai_confidence?: number | null
          amount?: number
          category?: string
          created_at?: string
          credit_card_account_id?: string | null
          description?: string | null
          id?: string
          investment_account_id?: string | null
          is_recurring?: boolean | null
          notes?: string | null
          payee_id?: string | null
          pocket_id?: string | null
          recurring_frequency?: string | null
          savings_account_id?: string | null
          transaction_date?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_credit_card_account_id_fkey"
            columns: ["credit_card_account_id"]
            isOneToOne: false
            referencedRelation: "credit_card_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_investment_account_id_fkey"
            columns: ["investment_account_id"]
            isOneToOne: false
            referencedRelation: "investment_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_payee_id_fkey"
            columns: ["payee_id"]
            isOneToOne: false
            referencedRelation: "payees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_pocket_id_fkey"
            columns: ["pocket_id"]
            isOneToOne: false
            referencedRelation: "budget_pockets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_savings_account_id_fkey"
            columns: ["savings_account_id"]
            isOneToOne: false
            referencedRelation: "savings_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_plans: {
        Row: {
          free_pocket_ids: string[]
          paid_until: string | null
          trial_ends_at: string
          user_id: string
        }
        Insert: {
          free_pocket_ids?: string[]
          paid_until?: string | null
          trial_ends_at?: string
          user_id: string
        }
        Update: {
          free_pocket_ids?: string[]
          paid_until?: string | null
          trial_ends_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_monthly_pocket_instance: {
        Args: { target_month: string; template_pocket_id: string }
        Returns: string
      }
      get_my_locked_pockets: {
        Args: { target_month: string }
        Returns: string[]
      }
      get_my_plan: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      plan_budget_months: {
        Args: { source_month: string; target_months: string[] }
        Returns: number
      }
      set_monthly_pocket_budget: {
        Args: { pocket_id: string; base_amount: number; apply_to_future?: boolean }
        Returns: undefined
      }
      set_my_free_pockets: {
        Args: { pocket_ids: string[] }
        Returns: undefined
      }
      update_pocket_amount: {
        Args: { amount_to_add: number; pocket_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
