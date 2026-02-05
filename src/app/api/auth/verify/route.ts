export async function POST(request: Request) {
  const { password } = await request.json();
  const correctPassword = process.env.SITE_PASSWORD;

  if (password === correctPassword) {
    return Response.json({ success: true });
  }
  return Response.json({ success: false }, { status: 401 });
}
