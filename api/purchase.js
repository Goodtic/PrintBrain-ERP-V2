export async function getPurchaseRequests(env){
  const { results } = await env.DB.prepare(`
    SELECT *
    FROM purchase_requests
    ORDER BY id DESC
    LIMIT 200
  `).all();

  return Response.json({
    ok:true,
    requests:results || []
  });
}

export async function createPurchaseRequest(request, env){
  const b = await request.json();

  const last = await env.DB.prepare(`
    SELECT id FROM purchase_requests ORDER BY id DESC LIMIT 1
  `).first();

  const next = (last?.id || 0) + 1;
  const request_no = "PR-" + String(next).padStart(5,"0");

  await env.DB.prepare(`
    INSERT INTO purchase_requests(
      request_no,
      job_no,
      material_type,
      material_id,
      material_name,
      required_qty,
      available_qty,
      shortage_qty,
      unit,
      supplier_name,
      priority,
      status,
      requested_by,
      assigned_to,
      notes,
      created_at
    )
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now','localtime'))
  `).bind(
    request_no,
    b.job_no,
    b.material_type,
    b.material_id,
    b.material_name,
    b.required_qty,
    b.available_qty,
    b.shortage_qty,
    b.unit || "sheet",
    b.supplier_name,
    b.priority || "Normal",
    "Pending",
    b.requested_by,
    b.assigned_to,
    b.notes
  ).run();

  await env.DB.prepare(`
    INSERT INTO purchase_notifications(
      purchase_request_id,
      notify_to_role,
      notify_to_user,
      message,
      status,
      created_at
    )
    VALUES(?,?,?,?,?,datetime('now','localtime'))
  `).bind(
    next,
    "Accountant/Supervisor/Purchase",
    b.assigned_to || "",
    "Purchase needed: " + b.material_name + " shortage " + b.shortage_qty + " " + (b.unit || "sheet"),
    "Unread"
  ).run();

  return Response.json({
    ok:true,
    request_no
  });
}