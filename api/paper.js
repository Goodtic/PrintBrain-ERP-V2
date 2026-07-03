export async function getPapers(env){

  const { results } = await env.DB.prepare(`
    SELECT *
    FROM paper_master
    ORDER BY paper_name
  `).all();

  return Response.json({
    ok:true,
    papers:results
  });

}

export async function savePaper(request, env){

  const p = await request.json();

  await env.DB.prepare(`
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
      notes

    )

    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)

  `)

  .bind(

    p.paper_name,
    p.brand,
    p.gsm,
    p.paper_type,
    p.sheet_width,
    p.sheet_height,
    p.packet_qty,
    p.packet_price,
    p.sheet_price,
    p.supplier_name,
    p.current_stock,
    p.minimum_stock,
    p.notes

  )

  .run();

  return Response.json({
    ok:true
  });

}