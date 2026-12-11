import { supabase } from './supabase';

export const ordersService = {
  /**
   * Submits an order atomically using Postgres function for server-side pricing and validation
   * @param {Object} orderPayload { table_number, notes, items: [{ product_id, quantity, notes, option_ids: [] }] }
   */
  async submitOrder({ tableNumber, notes, items }) {
    const isUUID = (str) => typeof str === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

    const formattedItems = items.map((item) => {
      const validOptionIds = (item.selectedOptions || [])
        .map((opt) => opt.id)
        .filter(isUUID);

      const nonUuidOptionNames = (item.selectedOptions || [])
        .filter((opt) => !isUUID(opt.id))
        .map((opt) => opt.name)
        .join('، ');

      const combinedNotes = [item.notes, nonUuidOptionNames ? `إضافات: ${nonUuidOptionNames}` : '']
        .filter(Boolean)
        .join(' | ');

      return {
        product_id: item.product.id,
        quantity: item.quantity,
        notes: combinedNotes,
        option_ids: validOptionIds,
      };
    });

    // Call atomic Postgres function
    const { data, error } = await supabase.rpc('create_order_atomic', {
      p_table_number: String(tableNumber),
      p_notes: notes || '',
      p_items: formattedItems,
    });

    if (error) throw error;
    return data; // Returns created order { id, order_number, total, ... }
  },

  /**
   * Fetch a single order with its items and options by ID (for customer order tracking)
   */
  async getOrderById(orderId) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          order_item_options (*)
        )
      `)
      .eq('id', orderId)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Fetch all orders for cashier/admin dashboard with filtering
   */
  async getOrders({ status, paymentStatus, limit = 50 } = {}) {
    let query = supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          order_item_options (*)
        )
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (status === 'confirmed') {
      query = query.in('status', ['confirmed', 'preparing']);
    } else if (status === 'completed') {
      query = query.in('status', ['completed', 'ready']);
    } else if (status && status !== 'all') {
      query = query.eq('status', status);
    }
    if (paymentStatus && paymentStatus !== 'all') {
      query = query.eq('payment_status', paymentStatus);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  /**
   * Update order status (pending, confirmed, preparing, ready, completed, cancelled)
   */
  async updateOrderStatus(orderId, status) {
    const updates = {
      status,
      updated_at: new Date().toISOString(),
    };
    if (status === 'completed' || status === 'ready') {
      updates.completed_at = new Date().toISOString();
    } else {
      updates.completed_at = null;
    }

    const { data, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update payment status (unpaid, paid, refunded)
   */
  async updatePaymentStatus(orderId, paymentStatus) {
    const { data, error } = await supabase
      .from('orders')
      .update({
        payment_status: paymentStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Realtime subscription for incoming orders
   */
  subscribeToOrders(onNewOrder, onUpdateOrder) {
    const channel = supabase
      .channel('public:orders')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          if (onNewOrder) onNewOrder(payload.new);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        (payload) => {
          if (onUpdateOrder) onUpdateOrder(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  /**
   * Realtime subscription for a specific customer order ID
   */
  subscribeToOrderById(orderId, onUpdateOrder) {
    const channel = supabase
      .channel(`order-track-${orderId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        (payload) => {
          if (onUpdateOrder) onUpdateOrder(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
