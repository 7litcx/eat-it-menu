import { supabase } from './supabase';

export const optionsService = {
  /**
   * Fetch all option groups with their option values
   */
  async getAllOptionGroups() {
    const { data, error } = await supabase
      .from('option_groups')
      .select(`
        *,
        option_values (*)
      `)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching option groups:', error);
      throw error;
    }

    return (data || []).map((grp) => ({
      ...grp,
      option_values: (grp.option_values || []).sort(
        (a, b) => (Number(a.additional_price) || 0) - (Number(b.additional_price) || 0)
      ),
    }));
  },

  /**
   * Create a new option group
   */
  async createOptionGroup(groupData) {
    const { data, error } = await supabase
      .from('option_groups')
      .insert([groupData])
      .select()
      .single();

    if (error) {
      console.error('Error creating option group:', error);
      throw error;
    }

    return data;
  },

  /**
   * Update an option group
   */
  async updateOptionGroup(id, updates) {
    const { data, error } = await supabase
      .from('option_groups')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating option group:', error);
      throw error;
    }

    return data;
  },

  /**
   * Delete an option group (and its values)
   */
  async deleteOptionGroup(id) {
    const { error } = await supabase
      .from('option_groups')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting option group:', error);
      throw error;
    }

    return true;
  },

  /**
   * Create an option value under a group
   */
  async createOptionValue(valueData) {
    const { data, error } = await supabase
      .from('option_values')
      .insert([valueData])
      .select()
      .single();

    if (error) {
      console.error('Error creating option value:', error);
      throw error;
    }

    return data;
  },

  /**
   * Update an option value
   */
  async updateOptionValue(id, updates) {
    const { data, error } = await supabase
      .from('option_values')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating option value:', error);
      throw error;
    }

    return data;
  },

  /**
   * Delete an option value
   */
  async deleteOptionValue(id) {
    const { error } = await supabase
      .from('option_values')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting option value:', error);
      throw error;
    }

    return true;
  },
};
