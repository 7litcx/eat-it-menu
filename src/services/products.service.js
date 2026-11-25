import { supabase } from './supabase';

export const productsService = {
  /**
   * Fetch active products with option groups for customer menu
   */
  async getProductsByCategory(categoryId) {
    let query = supabase
      .from('products')
      .select(`
        *,
        product_option_groups (
          option_groups (
            id,
            name,
            selection_type,
            is_required,
            min_selections,
            max_selections,
            option_values (*)
          )
        )
      `)
      .eq('is_available', true)
      .order('display_order', { ascending: true });

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  /**
   * Get single product details by ID with its option groups and values
   */
  async getProductById(productId) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        product_option_groups (
          option_groups (
            id,
            name,
            selection_type,
            is_required,
            min_selections,
            max_selections,
            option_values (*)
          )
        )
      `)
      .eq('id', productId)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Fetch all products for admin dashboard
   */
  async getAllProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(name)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createProduct(productData) {
    const { data, error } = await supabase
      .from('products')
      .insert([productData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateProduct(id, updates) {
    const { data, error } = await supabase
      .from('products')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteProduct(id) {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },
};
