// tools/verify-remote.mjs
import fetch from "node-fetch";

const backendUrl = process.argv[2];
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

if (!backendUrl) {
  console.error("❌ Missing backend URL argument");
  process.exit(1);
}

console.log(`🔍 Verifying backend at ${backendUrl}...`);

const report = {
  timestamp: new Date().toISOString(),
  backendUrl,
  checks: {},
};

async function check(endpoint, body = null, method = "GET") {
  const options = { method, headers: { "Content-Type": "application/json" } };
  if (body) options.body = JSON.stringify(body);

  try {
    const res = await fetch(`${backendUrl}${endpoint}`, options);
    const json = await res.json();
    report.checks[endpoint] = { status: res.status, ok: res.ok, json };
  } catch (err) {
    report.checks[endpoint] = { error: err.message };
  }
}

(async () => {
  // Health check
  await check("/api/health");

  // Try logging in admin
  if (adminEmail && adminPassword) {
    await check("/api/auth/login", { email: adminEmail, password: adminPassword }, "POST");
  }

  // Try fetching a LiveKit token (if available)
  await check("/api/streams/test/token");

  // Print summary
  console.log(JSON.stringify(report, null, 2));
})();
