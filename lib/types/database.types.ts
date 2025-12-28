export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      rooms: {
        Row: {
          id: string
          name: string
          floor: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          floor: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          floor?: number
          created_at?: string
        }
        Relationships: []
      }
      room_reservations: {
        Row: {
          id: string
          room_id: string | null
          user_id: string | null
          user_email: string
          reservation_date: string
          period: 'self_study_1' | 'self_study_2' | 'self_study_3' | 'extension_1' | 'extension_2'
          purpose: string | null
          created_at: string
        }
        Insert: {
          id?: string
          room_id?: string | null
          user_id?: string | null
          user_email: string
          reservation_date: string
          period: 'self_study_1' | 'self_study_2' | 'self_study_3' | 'extension_1' | 'extension_2'
          purpose?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          room_id?: string | null
          user_id?: string | null
          user_email?: string
          reservation_date?: string
          period?: 'self_study_1' | 'self_study_2' | 'self_study_3' | 'extension_1' | 'extension_2'
          purpose?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_reservations_room_id_fkey"
            columns: ["room_id"]
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
