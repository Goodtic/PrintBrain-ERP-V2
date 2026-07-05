export async function searchMaterials(request, env){
  const url = new URL(request.url);
  const q = url.searchParams.get("q") || "";

  const { results } = await env.DB.prepare(`
    SELECT *
    FROM paper_master
    WHERE paper_name LIKE ?
       OR brand LIKE ?
       OR supplier_name LIKE ?
    ORDER BY paper_name
    LIMIT 20
  `).bind(
    "%" + q + "%",
    "%" + q + "%",
    "%" + q + "%"
  ).all();

  return Response.json({
    ok:true,
    materials:results || []
  });
}

export async function createMaterialFromQuotation(request, env){
  const b = await request.json();

  const existing = await env.DB.prepare(`
    SELECT *
    FROM paper_master
    WHERE paper_name = ?
    LIMIT 1
  `).bind(b.paper_name).first();

  if(existing){
    return Response.json({
      ok:true,
      material:existing,
      message:"Material already exists"
    });
  }

  const result = await env.DB.prepare(`
    INSERT INTO paper_master(
      paper_name,
      brand,
      gsm,
      paper_type,
      sheet_width,
      sheet_height,
      packet_qty,
      packet_price,
      sheet_price,
      supplier_name,
      current_stock,
      minimum_stock,
      material_status,
      created_from,
      first_used_in,
      preferred_supplier,
      last_purchase_rate,
      notes,
      created_at
    )
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now','localtime'))
  `).bind(
    b.paper_name,
    b.brand || "",
    b.gsm || 0,
    b.paper_type || "Paper",
    b.sheet_width || 0,
    b.sheet_height || 0,
    0,
    0,
    b.rate || 0,
    b.supplier_name || "",
    0,
    0,
    "Quotation",
    "Quotation",
    b.quotation_no || "",
    b.supplier_name || "",
    b.rate || 0,
    b.notes || ""
  ).run();

  const material = await env.DB.prepare(`
    SELECT *
    FROM paper_master
    WHERE id = ?
  `).bind(result.meta.last_row_id).first();

  return Response.json({
    ok:true,
    material,
    message:"New quotation material created with stock 0"
  });
}
export async function convertQuotationToJob(request, env){
  const b = await request.json();
  const quotation_no = b.quotation_no;

  const year = new Date().getFullYear();

  const last = await env.DB.prepare(`
    SELECT id FROM job_orders ORDER BY id DESC LIMIT 1
  `).first();

  const next = (last?.id || 0) + 1;
  const job_no = "BZ-JO-" + year + "-" + String(next).padStart(5,"0");

  const materials = await env.DB.prepare(`
    SELECT *
    FROM quotation_materials
    WHERE quotation_no = ?
  `).bind(quotation_no).all();

  await env.DB.prepare(`
    INSERT INTO job_orders(
      job_no,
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
    VALUES(?,?,?,?,?,?,?,?,?,?,datetime('now','localtime'))
  `).bind(
    job_no,
    b.customer_name || "",
    quotation_no,
    b.work_type || "",
    b.work_details || "",
    b.priority || "Normal",
    b.delivery_date || "",
    "Created",
    b.remarks || "",
    b.created_by || ""
  ).run();

  for(const m of (materials.results || [])){
    const available = Number(m.available_qty || 0);
    const required = Number(m.required_qty || 0);
    const shortage = Math.max(required - available, 0);

    if(shortage > 0){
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
          notes,
          created_at
        )
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now','localtime'))
      `).bind(
        "PR-" + job_no,
        job_no,
        "Paper",
        m.material_id,
        m.material_name,
        required,
        available,
        shortage,
        m.unit || "sheet",
        m.supplier_name || "",
        "Normal",
        "Pending",
        b.created_by || "",
        "Auto created from quotation " + quotation_no
      ).run();
    }
  }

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
    "Converted from Quotation",
    quotation_no,
    b.created_by || ""
  ).run();

  return Response.json({
    ok:true,
    job_no
  });
}