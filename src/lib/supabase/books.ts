import { createClient } from './client'
import { Book } from '@/types/supabase'

export async function createBook(userId: string, title: string, text: string): Promise<Book> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('books')
    .insert({
      user_id: userId,
      title,
      text
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating book:', error)
    throw error
  }

  return data
}

export async function getBooksByUser(userId: string): Promise<Book[]> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('user_id', userId)
    .order('uploaded_at', { ascending: false })

  if (error) {
    console.error('Error fetching books:', error)
    throw error
  }

  return data || []
}

export async function getBookById(id: string, userId: string): Promise<Book | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return null // Book not found
    }
    console.error('Error fetching book:', error)
    throw error
  }

  return data
}

export async function deleteBook(id: string, userId: string): Promise<void> {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('books')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) {
    console.error('Error deleting book:', error)
    throw error
  }
}
