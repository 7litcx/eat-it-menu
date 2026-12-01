import { supabase } from './supabase';

async function invokeManageStaff(payload) {
  const { data, error } = await supabase.functions.invoke('manage-staff', {
    body: payload,
  });

  if (error) {
    // Extract detailed error message from FunctionsHttpError if present
    let msg = error.message || 'تعذر تنفيذ العملية';
    if (error.context && typeof error.context.json === 'function') {
      try {
        const errBody = await error.context.json();
        if (errBody?.error) msg = errBody.error;
      } catch {
        // ignore parse failure
      }
    }
    throw new Error(msg);
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
}

export const staffService = {
  /**
   * Fetch all staff members from Supabase profiles
   */
  async getAllStaff() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching profiles from Supabase:', error);
      throw error;
    }

    return (data || []).map((p) => ({
      ...p,
      email: p.email || (p.role === 'admin' ? 'admin@restaurant.com' : 'cashier@restaurant.com'),
    }));
  },

  /**
   * Create a new confirmed staff member via secure Edge Function (Auth + Profile)
   */
  async createStaff({ full_name, email, role, password }) {
    const res = await invokeManageStaff({
      action: 'create',
      full_name,
      email,
      role,
      password,
    });
    return res.staff;
  },

  /**
   * Reset/set password and ensure Auth account is confirmed for an existing staff member
   */
  async resetPassword(id, password) {
    return invokeManageStaff({
      action: 'reset_password',
      id,
      password,
    });
  },

  /**
   * Update staff active status or role
   */
  async updateStaff(id, updates) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating staff in Supabase:', error);
      throw error;
    }

    return data;
  },

  /**
   * Delete staff member from both profiles and Supabase Auth
   */
  async deleteStaff(id) {
    await invokeManageStaff({
      action: 'delete',
      id,
    });
    return true;
  },
};
