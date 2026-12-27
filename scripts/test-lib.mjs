import crypto from "node:crypto";

export function argValue(flag, fallback = "") {
  const index = process.argv.indexOf(flag);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1];
  return fallback;
}

export function baseUrl() {
  return (argValue("--base-url", process.env.BASE_URL || "http://127.0.0.1:8787")).replace(/\/$/, "");
}

export function assert(condition, message) {
  if (!condition) throw new Error(message);
}

export function uniquePhone() {
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `512555${suffix}`;
}

export async function createRequest(base, phone) {
  const response = await fetch(`${base}/api/requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      appointmentType: "road-test",
      metroSlug: "austin",
      officeSlugs: ["austin-north-lamar"],
      dateStart: "2027-02-01",
      dateEnd: "2027-02-12",
      timeOfDay: "any",
      fullName: "Alex Rivera",
      email: `alex.${phone}@example.com`,
      phone,
      smsOptIn: true,
      notes: "",
      company: "",
    }),
  });
  const data = await response.json();
  assert(response.ok, `POST /api/requests failed: ${response.status} ${JSON.stringify(data)}`);
  const requestId = data.requestId || data.reference;
  assert(/^FOS-[A-F0-9]{8}$/.test(requestId || ""), "Response is missing a FOS requestId.");
  assert(typeof data.payUrl === "string" && data.payUrl.includes(`/pay/${requestId}?t=`), "Response is missing a signed payment link.");
  return { ...data, requestId };
}

function twilioSignature(url, params, token) {
  const payload = Object.keys(params)
    .sort()
    .reduce((value, key) => `${value}${key}${params[key]}`, url);
  return crypto.createHmac("sha1", token).update(payload).digest("base64");
}

export async function postTwilio(base, { from, to = "+15555550100", body }) {
  const url = `${base}/api/webhooks/twilio`;
  const params = {
    From: from.startsWith("+") ? from : `+1${from.replace(/\D/g, "")}`,
    To: to,
    Body: body,
    MessageSid: `SM${crypto.randomBytes(16).toString("hex")}`,
  };
  const headers = { "Content-Type": "application/x-www-form-urlencoded" };
  const token = process.env.TWILIO_AUTH_TOKEN?.trim();
  if (token) headers["X-Twilio-Signature"] = twilioSignature(url, params, token);

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: new URLSearchParams(params),
  });
  const xml = await response.text();
  assert(response.ok, `Twilio webhook failed: ${response.status} ${xml}`);
  assert(xml.includes("<Response>") && xml.includes("<Message>"), `Expected TwiML reply, got: ${xml}`);
  return xml;
}

export function localPayPath(payUrl, base) {
  const parsed = new URL(payUrl);
  return `${base}${parsed.pathname}${parsed.search}`;
}

export function extractPayUrl(text) {
  const match = text.match(/https:\/\/firstopenslot\.com\/pay\/FOS-[A-F0-9]{8}\?t=[A-Za-z0-9_-]+/);
  assert(match, `No signed firstopenslot.com pay URL found in: ${text}`);
  return match[0];
}
