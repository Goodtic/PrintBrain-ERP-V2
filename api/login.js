export async function login(request, env) {
  const b = await request.json();

  const user = await env.DB.prepare(
    "SELECT id,name,username,role,permissions,active FROM users WHERE username=? AND password=? AND active=1"
  ).bind(b.username, b.password).first();

  if (!user) {
    return Response.json({ ok:false, error:"Wrong username or password" });
  }

  return Response.json({ ok:true, user });
}