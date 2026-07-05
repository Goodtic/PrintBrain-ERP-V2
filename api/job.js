export async function getJobs(env){
  const { results } = await env.DB.prepare(`
    SELECT *
    FROM job_orders
    ORDER BY id DESC
    LIMIT 200
  `).all();

  return Response.json({
    ok:true,
    jobs:results || []
  });
}

export async function createJob(request, env){
  const b = await request.json();

  const year = new Date().getFullYear();

  const last = await env.DB.prepare(`
    SELECT id FROM job_orders ORDER BY id DESC LIMIT 1
  `).first();

  const next = (last?.id || 0) + 1;
  const job_no = "BZ-JO-" + year + "-" + String(next).padStart(5,"0");

  await env.DB.prepare(`
    INSERT INTO job_orders(
      job_no,
      customer_id,
      customer_name,
      quotation_no,
      work_type,
      work_details,
      priority,
      delivery_date,
      status,
      remarks,
      created_by,
      created_at
    )
    VALUES(?,?,?,?,?,?,?,?,?,?,?,datetime('now','localtime'))
  `).bind(
    job_no,
    b.customer_id,
    b.customer_name,
    b.quotation_no,
    b.work_type,
    b.work_details,
    b.priority || "Normal",
    b.delivery_date,
    "Created",
    b.remarks,
    b.created_by
  ).run();

  await env.DB.prepare(`
    INSERT INTO job_order_timeline(
      job_order_id,
      job_no,
      action,
      notes,
      created_by,
      created_at
    )
    VALUES(?,?,?,?,?,datetime('now','localtime'))
  `).bind(
    next,
    job_no,
    "Job Order Created",
    b.work_type || "",
    b.created_by || ""
  ).run();

  return Response.json({
    ok:true,
    job_no
  });

}