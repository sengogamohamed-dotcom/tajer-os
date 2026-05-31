const mapOrderFromRow = (row) => ({
  id: row.id,
  userId: row.user_id,
  clientName: row.client_name,
  phone: row.phone,
  wilaya: row.wilaya,
  price: Number(row.price),
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapOrderToRow = (order, userId) => ({
  user_id: userId,
  client_name: order.clientName,
  phone: order.phone,
  wilaya: order.wilaya,
  price: order.price,
  status: order.status,
});

export class SupabaseOrderRepository {
  constructor(client, userId) {
    this.client = client;
    this.userId = userId;
  }

  async list() {
    const { data, error } = await this.client
      .from("orders")
      .select("*")
      .eq("user_id", this.userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data.map(mapOrderFromRow);
  }

  async create(order) {
    const { data, error } = await this.client
      .from("orders")
      .insert(mapOrderToRow(order, this.userId))
      .select()
      .single();

    if (error) throw error;
    return mapOrderFromRow(data);
  }

  async update(id, patch) {
    const rowPatch = {};
    if (patch.status) rowPatch.status = patch.status;

    const { error } = await this.client
      .from("orders")
      .update(rowPatch)
      .eq("id", id)
      .eq("user_id", this.userId);

    if (error) throw error;
  }

  async remove(id) {
    const { error } = await this.client.from("orders").delete().eq("id", id).eq("user_id", this.userId);
    if (error) throw error;
  }

  subscribe(callback) {
    const channel = this.client
      .channel(`orders:${this.userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders", filter: `user_id=eq.${this.userId}` },
        callback,
      )
      .subscribe();

    return () => this.client.removeChannel(channel);
  }
}
