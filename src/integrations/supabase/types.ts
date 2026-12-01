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
      accounts: {
        Row: {
          account_name: string
          account_number: string
          account_type: string
          autopay_enabled: boolean
          available_balance: number
          balance: number
          created_at: string | null
          credit_limit: number | null
          id: string
          is_active: boolean | null
          is_frozen: boolean
          last_payment_at: string | null
          minimum_payment: number
          payment_due_date: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_name: string
          account_number: string
          account_type: string
          autopay_enabled?: boolean
          available_balance?: number
          balance?: number
          created_at?: string | null
          credit_limit?: number | null
          id?: string
          is_active?: boolean | null
          is_frozen?: boolean
          last_payment_at?: string | null
          minimum_payment?: number
          payment_due_date?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          account_name?: string
          account_number?: string
          account_type?: string
          autopay_enabled?: boolean
          available_balance?: number
          balance?: number
          created_at?: string | null
          credit_limit?: number | null
          id?: string
          is_active?: boolean | null
          is_frozen?: boolean
          last_payment_at?: string | null
          minimum_payment?: number
          payment_due_date?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_ai_access_blocks: {
        Row: {
          blocked_at: string
          message: string
          model: string
          status: number
        }
        ComputedFields: never
        Insert: {
          blocked_at?: string
          message: string
          model: string
          status: number
        }
        Update: {
          blocked_at?: string
          message?: string
          model?: string
          status?: number
        }
        Relationships: []
      }
      admin_reserve: {
        Row: {
          available_balance: number
          id: number
          total_allocation: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_balance?: number
          id?: number
          total_allocation?: number
          updated_at?: string
        }
        Update: {
          available_balance?: number
          id?: number
          total_allocation?: number
          updated_at?: string
        }
        Relationships: []
      }
      admin_reserve_movements: {
        Row: {
          account_id: string
          actor_id: string
          amount: number
          created_at: string
          id: string
          reserve_after: number
          transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          actor_id: string
          amount: number
          created_at?: string
          id?: string
          reserve_after: number
          transaction_id?: string | null
        }
        Update: {
          account_id?: string
          actor_id?: string
          amount?: number
          created_at?: string
          id?: string
          reserve_after?: number
          transaction_id?: string | null
        }
        Relationships: []
      }
      admin_review_decisions: {
        Row: {
          actor_id: string
          created_at: string
          decision: string
          id: string
          note: string | null
          status_after: string | null
          status_before: string | null
          transaction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          decision: string
          id?: string
          note?: string | null
          status_after?: string | null
          status_before?: string | null
          transaction_id: string
          user_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          decision?: string
          id?: string
          note?: string | null
          status_after?: string | null
          status_before?: string | null
          transaction_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_review_decisions_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      allocation_requests: {
        Row: {
          account_id: string
          amount: number
          created_at: string
          id: string
          note: string | null
          requested_by: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          transaction_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          created_at?: string
          id?: string
          note?: string | null
          requested_by: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          transaction_id?: string | null
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string
          id?: string
          note?: string | null
          requested_by?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          transaction_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "allocation_requests_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          active: boolean
          body: string
          created_at: string
          created_by: string | null
          id: string
          severity: string
          target_user_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          severity?: string
          target_user_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          severity?: string
          target_user_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      check_deposits: {
        Row: {
          account_id: string
          ai_review: string | null
          ai_reviewed_at: string | null
          ai_verdict: string | null
          amount: number
          back_path: string | null
          created_at: string
          created_by: string
          escalated_at: string | null
          front_path: string | null
          id: string
          memo: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          transaction_id: string | null
          user_id: string
          verification_code: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          ai_review?: string | null
          ai_reviewed_at?: string | null
          ai_verdict?: string | null
          amount: number
          back_path?: string | null
          created_at?: string
          created_by?: string
          escalated_at?: string | null
          front_path?: string | null
          id?: string
          memo?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          transaction_id?: string | null
          user_id: string
          verification_code?: string | null
        }
        Update: {
          account_id?: string
          ai_review?: string | null
          ai_reviewed_at?: string | null
          ai_verdict?: string | null
          amount?: number
          back_path?: string | null
          created_at?: string
          created_by?: string
          escalated_at?: string | null
          front_path?: string | null
          id?: string
          memo?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          transaction_id?: string | null
          user_id?: string
          verification_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "check_deposits_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      coin_addresses: {
        Row: {
          address: string
          created_at: string
          symbol: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          symbol: string
          user_id: string
        }
        Update: {
          address?: string
          created_at?: string
          symbol?: string
          user_id?: string
        }
        Relationships: []
      }
      coin_balances: {
        Row: {
          address: string | null
          balance: number
          units: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          balance?: number
          units?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          balance?: number
          units?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      coin_rates: {
        Row: {
          symbol: string
          updated_at: string
          usd: number
        }
        ComputedFields: never
        Insert: {
          symbol: string
          updated_at?: string
          usd: number
        }
        Update: {
          symbol?: string
          updated_at?: string
          usd?: number
        }
        Relationships: []
      }
      coin_swaps: {
        Row: {
          created_at: string
          from_symbol: string
          from_units: number
          id: string
          rate: number
          to_symbol: string
          to_units: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_symbol: string
          from_units: number
          id?: string
          rate: number
          to_symbol: string
          to_units: number
          user_id: string
        }
        Update: {
          created_at?: string
          from_symbol?: string
          from_units?: number
          id?: string
          rate?: number
          to_symbol?: string
          to_units?: number
          user_id?: string
        }
        Relationships: []
      }
      coin_transfers: {
        Row: {
          amount: number
          created_at: string
          id: string
          kind: string
          note: string | null
          recipient_id: string
          sender_id: string | null
          symbol: string
          units: number | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          recipient_id: string
          sender_id?: string | null
          symbol?: string
          units?: number | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          recipient_id?: string
          sender_id?: string | null
          symbol?: string
          units?: number | null
        }
        Relationships: []
      }
      deposit_slips: {
        Row: {
          account_id: string
          amount: number
          check_deposit_id: string | null
          code: string
          created_at: string
          issued_by: string
          memo: string | null
          status: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          check_deposit_id?: string | null
          code: string
          created_at?: string
          issued_by: string
          memo?: string | null
          status?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          check_deposit_id?: string | null
          code?: string
          created_at?: string
          issued_by?: string
          memo?: string | null
          status?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deposit_slips_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      device_login_events: {
        Row: {
          created_at: string
          device_id: string
          device_row: string | null
          event_type: string
          id: string
          ip: string | null
          label: string | null
          lat: number | null
          lng: number | null
          location_label: string | null
          meta: NonNullable<Json>
          platform: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          device_row?: string | null
          event_type?: string
          id?: string
          ip?: string | null
          label?: string | null
          lat?: number | null
          lng?: number | null
          location_label?: string | null
          meta?: NonNullable<Json>
          platform?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          device_id?: string
          device_row?: string | null
          event_type?: string
          id?: string
          ip?: string | null
          label?: string | null
          lat?: number | null
          lng?: number | null
          location_label?: string | null
          meta?: NonNullable<Json>
          platform?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      invitations: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          note: string | null
          role: Database["public"]["Enums"]["app_role"]
          status: string
          token: string
          updated_at: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          note?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          token?: string
          updated_at?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          note?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          token?: string
          updated_at?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      note_review_exemptions: {
        Row: {
          active: boolean
          changed_at: string
          created_at: string
          set_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          changed_at?: string
          created_at?: string
          set_by?: string | null
          user_id: string
        }
        Update: {
          active?: boolean
          changed_at?: string
          created_at?: string
          set_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      payees: {
        Row: {
          account_number: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          payee_name: string
          payee_type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          payee_name: string
          payee_type?: string | null
          user_id: string
        }
        Update: {
          account_number?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          payee_name?: string
          payee_type?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          created_at: string | null
          date_of_birth: string | null
          device_limit: number
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          preferred_currency: string
          staff_pin_hash: string | null
          transfer_pin_hash: string | null
          two_factor_enabled: boolean
          two_factor_method: string | null
          ui_theme: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          device_limit?: number
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          preferred_currency?: string
          staff_pin_hash?: string | null
          transfer_pin_hash?: string | null
          two_factor_enabled?: boolean
          two_factor_method?: string | null
          ui_theme?: string
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          device_limit?: number
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          preferred_currency?: string
          staff_pin_hash?: string | null
          transfer_pin_hash?: string | null
          two_factor_enabled?: boolean
          two_factor_method?: string | null
          ui_theme?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      scheduled_calls: {
        Row: {
          agent_notes: string | null
          assigned_to: string | null
          created_at: string
          customer_name: string
          email: string
          id: string
          phone: string
          reason: string
          scheduled_at: string
          status: string
          ticket_id: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          customer_name: string
          email: string
          id?: string
          phone: string
          reason: string
          scheduled_at: string
          status?: string
          ticket_id?: string | null
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          customer_name?: string
          email?: string
          id?: string
          phone?: string
          reason?: string
          scheduled_at?: string
          status?: string
          ticket_id?: string | null
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_calls_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_payments: {
        Row: {
          account_id: string
          amount: number
          created_at: string | null
          frequency: string | null
          id: string
          is_active: boolean | null
          next_payment_date: string
          payee_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          created_at?: string | null
          frequency?: string | null
          id?: string
          is_active?: boolean | null
          next_payment_date: string
          payee_id?: string | null
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string | null
          frequency?: string | null
          id?: string
          is_active?: boolean | null
          next_payment_date?: string
          payee_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_payments_payee_id_fkey"
            columns: ["payee_id"]
            isOneToOne: false
            referencedRelation: "payees"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          meta: NonNullable<Json>
          target_id: string | null
          target_type: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          meta?: NonNullable<Json>
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          meta?: NonNullable<Json>
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          ai_summary: string | null
          assigned_to: string | null
          category: string | null
          created_at: string
          customer_email: string
          customer_name: string
          description: string
          id: string
          priority: string
          source: string
          staff_reply_pin: string | null
          status: string
          subject: string
          ticket_number: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_summary?: string | null
          assigned_to?: string | null
          category?: string | null
          created_at?: string
          customer_email: string
          customer_name: string
          description: string
          id?: string
          priority?: string
          source?: string
          staff_reply_pin?: string | null
          status?: string
          subject: string
          ticket_number?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_summary?: string | null
          assigned_to?: string | null
          category?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string
          description?: string
          id?: string
          priority?: string
          source?: string
          staff_reply_pin?: string | null
          status?: string
          subject?: string
          ticket_number?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ticket_messages: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_size: number | null
          attachment_type: string | null
          created_at: string
          id: string
          message: string
          sender_id: string | null
          sender_type: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          created_at?: string
          id?: string
          message: string
          sender_id?: string | null
          sender_type: string
          ticket_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          created_at?: string
          id?: string
          message?: string
          sender_id?: string | null
          sender_type?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      token_balances: {
        Row: {
          symbol: string
          units: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          symbol: string
          units?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          symbol?: string
          units?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          account_id: string
          amount: number
          balance_after: number
          category: string
          created_at: string | null
          currency: string
          description: string
          id: string
          recipient_email: string | null
          recipient_name: string | null
          reference_number: string | null
          status: string | null
          transaction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          balance_after: number
          category: string
          created_at?: string | null
          currency?: string
          description: string
          id?: string
          recipient_email?: string | null
          recipient_name?: string | null
          reference_number?: string | null
          status?: string | null
          transaction_type: string
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          balance_after?: number
          category?: string
          created_at?: string | null
          currency?: string
          description?: string
          id?: string
          recipient_email?: string | null
          recipient_name?: string | null
          reference_number?: string | null
          status?: string | null
          transaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      user_devices: {
        Row: {
          admin_notes: string | null
          blocked_at: string | null
          can_deposit: boolean
          can_transfer: boolean
          created_at: string
          device_id: string
          first_seen: string
          id: string
          ip: string | null
          is_blocked: boolean
          is_revoked: boolean
          label: string | null
          last_seen: string
          lat: number | null
          lng: number | null
          location_label: string | null
          platform: string | null
          revoked_at: string | null
          updated_at: string
          user_agent: string | null
          user_id: string
          view_only: boolean
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          blocked_at?: string | null
          can_deposit?: boolean
          can_transfer?: boolean
          created_at?: string
          device_id: string
          first_seen?: string
          id?: string
          ip?: string | null
          is_blocked?: boolean
          is_revoked?: boolean
          label?: string | null
          last_seen?: string
          lat?: number | null
          lng?: number | null
          location_label?: string | null
          platform?: string | null
          revoked_at?: string | null
          updated_at?: string
          user_agent?: string | null
          user_id: string
          view_only?: boolean
        }
        Update: {
          admin_notes?: string | null
          blocked_at?: string | null
          can_deposit?: boolean
          can_transfer?: boolean
          created_at?: string
          device_id?: string
          first_seen?: string
          id?: string
          ip?: string | null
          is_blocked?: boolean
          is_revoked?: boolean
          label?: string | null
          last_seen?: string
          lat?: number | null
          lng?: number | null
          location_label?: string | null
          platform?: string | null
          revoked_at?: string | null
          updated_at?: string
          user_agent?: string | null
          user_id?: string
          view_only?: boolean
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
      zelle_contacts: {
        Row: {
          contact_email: string | null
          contact_name: string
          contact_phone: string | null
          created_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          contact_name: string
          contact_phone?: string | null
          created_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          contact_email?: string | null
          contact_name?: string
          contact_phone?: string | null
          created_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      adjust_account_balance: {
        Args: { p_account: string; p_delta: number }
        Returns: number
      }
      admin_adjust_account_balance: {
        Args: { p_account: string; p_delta: number; p_note?: string }
        Returns: number
      }
      admin_complete_pending_deposit: {
        Args: { p_tx: string }
        Returns: number
      }
      admin_create_check_deposit: {
        Args: { p_account: string; p_amount: number; p_memo: string }
        Returns: string
      }
      admin_create_ticket: {
        Args: {
          p_assigned_to?: string
          p_category?: string
          p_description: string
          p_priority?: string
          p_subject: string
          p_user: string
        }
        Returns: string
      }
      admin_decide_transaction: {
        Args: { p_decision: string; p_note?: string; p_tx: string }
        Returns: string
      }
      admin_grant_role: {
        Args: {
          p_role: Database["public"]["Enums"]["app_role"]
          p_user: string
        }
        Returns: boolean
      }
      admin_issue_coins: { Args: { p_amount: number }; Returns: number }
      admin_issue_deposit_slip: {
        Args: { p_account: string; p_amount: number; p_memo: string }
        Returns: Json
      }
      admin_post_pending_deposit: {
        Args: { p_account: string; p_amount: number; p_reason: string }
        Returns: string
      }
      admin_request_allocation: {
        Args: { p_account: string; p_amount: number; p_note?: string }
        Returns: string
      }
      admin_restore_device: { Args: { p_device: string }; Returns: boolean }
      admin_review_allocation: {
        Args: { p_approve: boolean; p_note?: string; p_request: string }
        Returns: string
      }
      admin_review_check_deposit: {
        Args: { p_approve: boolean; p_id: string; p_note: string }
        Returns: string
      }
      admin_revoke_device: { Args: { p_device: string }; Returns: boolean }
      admin_revoke_role: {
        Args: {
          p_role: Database["public"]["Enums"]["app_role"]
          p_user: string
        }
        Returns: boolean
      }
      admin_set_account_frozen: {
        Args: { p_account: string; p_frozen: boolean; p_reason?: string }
        Returns: boolean
      }
      admin_set_all_ui_theme: { Args: { p_theme: string }; Returns: number }
      admin_set_device_blocked: {
        Args: { p_blocked: boolean; p_device: string }
        Returns: boolean
      }
      admin_set_device_limit: {
        Args: { p_limit: number; p_user: string }
        Returns: number
      }
      admin_set_device_permissions: {
        Args: {
          p_can_deposit: boolean
          p_can_transfer: boolean
          p_device: string
          p_notes?: string
          p_view_only: boolean
        }
        Returns: boolean
      }
      admin_set_user_ui_theme: {
        Args: { p_theme: string; p_user: string }
        Returns: boolean
      }
      admin_update_transaction_amount: {
        Args: { p_amount: number; p_reason?: string; p_tx: string }
        Returns: number
      }
      admin_update_transaction_status: {
        Args: { p_status: string; p_tx: string }
        Returns: boolean
      }
      apply_balance_delta: {
        Args: { p_account: string; p_delta: number }
        Returns: number
      }
      buy_coins: {
        Args: {
          p_account: string
          p_min_out?: number
          p_symbol: string
          p_usd: number
        }
        Returns: number
      }
      coin_activity: {
        Args: Record<PropertyKey, never>
        Returns: {
          amount: number
          counterparty: string
          created_at: string
          direction: string
          id: string
          kind: string
          note: string
        }[]
      }
      coin_activity_all: {
        Args: Record<PropertyKey, never>
        Returns: {
          amount: number
          counterparty: string
          created_at: string
          direction: string
          id: string
          kind: string
          note: string
          symbol: string
        }[]
      }
      coin_address_for: {
        Args: { p_symbol: string; p_user: string }
        Returns: string
      }
      confirm_my_transfer: { Args: { p_tx: string }; Returns: boolean }
      confirm_my_transfer_with_note: {
        Args: { p_note: string; p_tx: string }
        Returns: boolean
      }
      escalate_stale_check_deposits: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      fund_admin_credit_from_reserve: {
        Args: { p_account: string; p_amount: number; p_tx?: string }
        Returns: undefined
      }
      generate_ticket_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_investment_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_staff_pin: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_transfer_pin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_support_staff: { Args: { _user_id: string }; Returns: boolean }
      log_staff_action: {
        Args: {
          _action: string
          _meta?: Json
          _target_id: string
          _target_type: string
        }
        Returns: undefined
      }
      my_coin_address: { Args: Record<PropertyKey, never>; Returns: string }
      my_coin_addresses: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          symbol: string
        }[]
      }
      pay_credit_card: {
        Args: { p_amount: number; p_credit: string; p_from: string }
        Returns: number
      }
      process_my_overdue_credit_payments: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      sell_coins: {
        Args: {
          p_account: string
          p_min_usd?: number
          p_symbol: string
          p_units: number
        }
        Returns: number
      }
      send_coins: {
        Args: { p_amount: number; p_note?: string; p_recipient_email: string }
        Returns: number
      }
      send_tokens: {
        Args: {
          p_amount: number
          p_note?: string
          p_recipient: string
          p_symbol: string
        }
        Returns: number
      }
      set_staff_pin: { Args: { _pin: string }; Returns: boolean }
      set_transfer_pin: { Args: { _pin: string }; Returns: boolean }
      staff_claim_ticket: {
        Args: { p_ticket: string }
        Returns: {
          assigned_to: string
          newly_generated: boolean
          pin: string
        }[]
      }
      swap_coins: {
        Args: {
          p_amount: number
          p_from: string
          p_min_out?: number
          p_to: string
        }
        Returns: number
      }
      verify_staff_pin: { Args: { _pin: string }; Returns: boolean }
      verify_ticket_pin: {
        Args: { p_pin: string; p_ticket: string }
        Returns: boolean
      }
      verify_transfer_pin: { Args: { _pin: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "support" | "user" | "tx_support" | "investor"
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
      app_role: ["admin", "support", "user", "tx_support", "investor"],
    },
  },
} as const
