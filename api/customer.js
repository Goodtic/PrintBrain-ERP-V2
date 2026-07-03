export async function getCustomers(env){

  const customers = await env.DB.prepare(`
    SELECT *
    FROM customers
    ORDER BY id DESC
  `).all();

  return Response.json({
    ok:true,
    customers:customers.results || []
  });

}

export async function saveCustomer(request,env){

  const b = await request.json();

  await env.DB.prepare(`
    INSERT INTO customers(
      customer_code,
      company_name,
      contact_person,
      mobile,
      whatsapp,
      email,
      gst_no,
      address,
      credit_limit,
      payment_terms,
      notes
    )
    VALUES(?,?,?,?,?,?,?,?,?,?,?)
  `).bind(

    b.customer_code,
    b.company_name,
    b.contact_person,
    b.mobile,
    b.whatsapp,
    b.email,
    b.gst_no,
    b.address,
    b.credit_limit,
    b.payment_terms,
    b.notes

  ).run();

  return Response.json({
    ok:true
  });

}