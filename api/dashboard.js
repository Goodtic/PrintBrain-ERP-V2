export async function dashboard(env) {
  const customers = await env.DB.prepare("SELECT COUNT(*) AS c FROM customers").first();
  const quotations = await env.DB.prepare("SELECT COUNT(*) AS c FROM quotations").first();
  const stock = await env.DB.prepare("SELECT COUNT(*) AS c FROM stock").first();
  const users = await env.DB.prepare("SELECT COUNT(*) AS c FROM users").first();

  return Response.json({
    ok: true,
    customers: customers.c || 0,
    quotations: quotations.c || 0,
    stock: stock.c || 0,
    users: users.c || 0
  });
}