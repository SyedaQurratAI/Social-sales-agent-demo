export const fallbackProducts = [
  { id: "1", name: "Pink Kurti", price: 3499, sizes: ["Small", "Medium", "Large"], stock: 14, color: "Pink", fabric: "Lawn", delivery: "3 to 5 din" },
  { id: "2", name: "Blue Embroidered Suit", price: 6499, sizes: ["Small", "Medium", "Large", "XL"], stock: 8, color: "Blue", fabric: "Chiffon", delivery: "3 to 5 din" },
  { id: "3", name: "White Cotton Kurta", price: 2999, sizes: ["Small", "Medium", "Large"], stock: 20, color: "White", fabric: "Cotton", delivery: "2 to 4 din" },
  { id: "4", name: "Black Abaya", price: 5499, sizes: ["Medium", "Large", "XL"], stock: 6, color: "Black", fabric: "Nida", delivery: "4 to 6 din" },
  { id: "5", name: "Green Lawn 2 Piece", price: 4499, sizes: ["Small", "Medium", "Large"], stock: 11, color: "Green", fabric: "Lawn", delivery: "3 to 5 din" }
];

export async function getProducts() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_ADMIN_TOKEN;
  if (!domain || !token) return fallbackProducts;

  const response = await fetch(`https://${domain}/admin/api/2025-01/products.json?status=active&limit=50`, {
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" }
  });
  if (!response.ok) return fallbackProducts;
  const data = await response.json();
  return (data.products || []).map((product) => {
    const variant = product.variants?.[0] || {};
    const sizes = [...new Set((product.variants || []).map((item) => item.option1).filter(Boolean))];
    return {
      id: String(product.id),
      variantId: variant.id,
      name: product.title,
      price: Number(variant.price || 0),
      sizes: sizes.length ? sizes : ["Free Size"],
      stock: (product.variants || []).reduce((sum, item) => sum + Number(item.inventory_quantity || 0), 0),
      color: "",
      fabric: product.product_type || "",
      delivery: process.env.STORE_DELIVERY_TIME || "3 to 5 din"
    };
  });
}

export async function createShopifyDraftOrder(order) {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_ADMIN_TOKEN;
  if (!domain || !token || !order.product.variantId) return null;

  const response = await fetch(`https://${domain}/admin/api/2025-01/draft_orders.json`, {
    method: "POST",
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({
      draft_order: {
        line_items: [{ variant_id: order.product.variantId, quantity: 1 }],
        shipping_address: {
          first_name: order.name,
          phone: order.phone,
          city: order.city,
          address1: order.address,
          country: "Pakistan"
        },
        note: `Social sales agent order from ${order.channel}. Size ${order.size}. Cash on delivery.`
      }
    })
  });
  if (!response.ok) return null;
  const data = await response.json();
  return data.draft_order?.name || String(data.draft_order?.id || "");
}
