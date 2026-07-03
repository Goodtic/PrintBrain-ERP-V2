export async function getUsers(env) {
  const users = await env.DB.prepare(`
    SELECT id,name,username,role,mobile,active,permissions,last_login,created_at
    FROM users
    ORDER BY id DESC
  `).all();

  return Response.json({
    ok: true,
    users: users.results || []
  });
}

export async function saveUser(request, env) {
  const b = await request.json();

  await env.DB.prepare(`
    INSERT INTO users(name,username,password,role,mobile,active,permissions,created_at)
    VALUES(?,?,?,?,?,?,?,datetime('now','localtime'))
  `).bind(
    b.name,
    b.username,
    b.password,
    b.role,
    b.mobile,
    1,
    b.permissions
  ).run();

  return Response.json({ ok: true });
}