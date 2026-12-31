import crypto from "node:crypto";
import fs from "node:fs";
import { cookies } from "next/headers";

const FILE = "data/users.json";
const WEEK = 7 * 24 * 60 * 60;
const users = () => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) { if (e.code === "ENOENT") return {}; throw e; } };
const hash = (p, salt) => crypto.scryptSync(p, salt, 32).toString("hex");
const sign = (v) => {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is not set");
  return crypto.createHmac("sha256", process.env.AUTH_SECRET).update(v).digest("hex");
};
const fail = (error, status = 400) => Response.json({ error }, { status });

export async function GET() {
  const [data, sig] = ((await cookies()).get("knh_user")?.value || "").split(".");
  if (!sig || sig !== sign(data)) return Response.json({ email: null });
  const { email, exp } = JSON.parse(Buffer.from(data, "base64url").toString());
  return Response.json({ email: exp > Date.now() ? email : null });
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length > 100)
    return fail("Enter a valid email and a password of at least 8 characters.");

  const all = users();
  const user = Object.hasOwn(all, email) ? all[email] : null;
  if (body.mode === "signup") {
    if (user) return fail("This email is already registered.");
    const salt = crypto.randomBytes(16).toString("hex");
    all[email] = { salt, hash: hash(password, salt) };
    try {
      fs.mkdirSync("data", { recursive: true });
      fs.writeFileSync(FILE, JSON.stringify(all, null, 2));
    } catch { return fail("Sign up isn't available on this server.", 503); }
  } else if (!user || !crypto.timingSafeEqual(Buffer.from(user.hash), Buffer.from(hash(password, user.salt)))) {
    return fail("Wrong email or password.", 401);
  }

  const data = Buffer.from(JSON.stringify({ email, exp: Date.now() + WEEK * 1000 })).toString("base64url");
  (await cookies()).set("knh_user", `${data}.${sign(data)}`, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: WEEK,
    secure: process.env.NODE_ENV === "production",
  });
  return Response.json({ email });
}

export async function DELETE() {
  (await cookies()).delete("knh_user");
  return Response.json({ email: null });
}
