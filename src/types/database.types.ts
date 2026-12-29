export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  folio: {
    Tables: {
      bag_items: {
        Row: {
          user_id: string;
          book_id: string;
          quantity: number;
          added_at: string;
        };
        Insert: {
          user_id?: string;
          book_id: string;
          quantity?: number;
          added_at?: string;
        };
        Update: {
          user_id?: string;
          book_id?: string;
          quantity?: number;
          added_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'bag_items_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
        ];
      };
      books: {
        Row: {
          id: string;
          slug: string;
          title_en: string;
          title_ar: string;
          author_en: string;
          author_ar: string;
          genre: 'novels' | 'mystery' | 'science' | 'history' | 'cooking' | 'children';
          price: number;
          pages: number;
          year: number;
          stock: number;
          art: string;
          colours: string[];
          spine: number;
          blurb_en: string;
          blurb_ar: string;
          opening_en: string;
          opening_ar: string;
          note_en: string | null;
          note_ar: string | null;
          place: number;
        };
        Insert: {
          id?: string;
          slug: string;
          title_en: string;
          title_ar: string;
          author_en: string;
          author_ar: string;
          genre: 'novels' | 'mystery' | 'science' | 'history' | 'cooking' | 'children';
          price: number;
          pages: number;
          year: number;
          stock?: number;
          art: string;
          colours: string[];
          spine: number;
          blurb_en: string;
          blurb_ar: string;
          opening_en: string;
          opening_ar: string;
          note_en?: string | null;
          note_ar?: string | null;
          place: number;
        };
        Update: {
          id?: string;
          slug?: string;
          title_en?: string;
          title_ar?: string;
          author_en?: string;
          author_ar?: string;
          genre?: 'novels' | 'mystery' | 'science' | 'history' | 'cooking' | 'children';
          price?: number;
          pages?: number;
          year?: number;
          stock?: number;
          art?: string;
          colours?: string[];
          spine?: number;
          blurb_en?: string;
          blurb_ar?: string;
          opening_en?: string;
          opening_ar?: string;
          note_en?: string | null;
          note_ar?: string | null;
          place?: number;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          order_id: string;
          book_id: string;
          quantity: number;
          price: number;
        };
        Insert: {
          order_id: string;
          book_id: string;
          quantity: number;
          price: number;
        };
        Update: {
          order_id?: string;
          book_id?: string;
          quantity?: number;
          price?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'order_items_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'order_items_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          number: number;
          user_id: string;
          name: string;
          phone: string;
          address: string;
          city: string;
          card: string;
          subtotal: number;
          delivery: number;
          total: number;
          placed_at: string;
        };
        Insert: {
          id?: string;
          number?: number;
          user_id: string;
          name: string;
          phone: string;
          address: string;
          city: string;
          card?: string;
          subtotal: number;
          delivery: number;
          total: number;
          placed_at?: string;
        };
        Update: {
          id?: string;
          number?: number;
          user_id?: string;
          name?: string;
          phone?: string;
          address?: string;
          city?: string;
          card?: string;
          subtotal?: number;
          delivery?: number;
          total?: number;
          placed_at?: string;
        };
        Relationships: [];
      };
      saved: {
        Row: {
          user_id: string;
          book_id: string;
          saved_at: string;
        };
        Insert: {
          user_id?: string;
          book_id: string;
          saved_at?: string;
        };
        Update: {
          user_id?: string;
          book_id?: string;
          saved_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'saved_book_id_fkey';
            columns: ['book_id'];
            isOneToOne: false;
            referencedRelation: 'books';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      add_to_bag: {
        Args: { book: string };
        Returns: undefined;
      };
      place_order: {
        Args: { name: string; phone: string; address: string; city: string; card: string };
        Returns: number;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
