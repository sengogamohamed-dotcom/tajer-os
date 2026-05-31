const mapProfitFromRow = (row) => ({
  id: row.id,
  userId: row.user_id,
  productCost: Number(row.product_cost),
  sellingPrice: Number(row.selling_price),
  adsCost: Number(row.ads_cost),
  deliveryCost: Number(row.delivery_cost),
  returnRate: Number(row.return_rate),
  netProfit: Number(row.net_profit),
  profitPerOrder: Number(row.profit_per_order),
  breakEvenPoint: Number(row.break_even_point),
  roas: Number(row.roas),
  createdAt: row.created_at,
});

export class SupabaseProfitRepository {
  constructor(client, userId) {
    this.client = client;
    this.userId = userId;
  }

  async list() {
    const { data, error } = await this.client
      .from("profits")
      .select("*")
      .eq("user_id", this.userId)
      .order("created_at", { ascending: false })
      .limit(8);

    if (error) throw error;
    return data.map(mapProfitFromRow);
  }

  async create(inputs, result) {
    const { data, error } = await this.client
      .from("profits")
      .insert({
        user_id: this.userId,
        product_cost: result.inputs.productCost,
        selling_price: result.inputs.sellingPrice,
        ads_cost: result.inputs.adsCost,
        delivery_cost: result.inputs.deliveryCost,
        return_rate: result.inputs.returnRate,
        net_profit: result.netProfit,
        profit_per_order: result.profitPerOrder,
        break_even_point: result.breakEvenPoint,
        roas: result.roas,
      })
      .select()
      .single();

    if (error) throw error;
    return mapProfitFromRow(data);
  }
}
