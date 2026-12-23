import crypto from "node:crypto";
import { agentReply } from "../lib/agent.js";

export const config = { api: { bodyParser: false } };

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v21.0";

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

function validSignature(rawBody, signature) {
  const secret = process.env.META_APP_SECRET;
  if (!secret) return true;
  if (!signature) return false;
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function sendWhatsApp(to, text) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!phoneNumberId || !token) return;
  await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: { body: text }
    })
  });
}

async function sendMessenger(recipientId, text) {
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  if (!token) return;
  await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/me/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      recipient: { id: recipientId },
      messaging_type: "RESPONSE",
      message: { text }
    })
  });
}

async function sendInstagram(recipientId, text) {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN || process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  const accountId = process.env.INSTAGRAM_ACCOUNT_ID || "me";
  if (!token) return;
  await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${accountId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      recipient: { id: recipientId },
      message: { text }
    })
  });
}

async function alertOwner(message) {
  const owner = process.env.OWNER_WHATSAPP_NUMBER;
  if (owner && message) await sendWhatsApp(owner, message);
}

async function handleResult(channel, userId, text, send) {
  const result = await agentReply({ channel, userId, text });
  await send(userId, result.text);
  if (result.alert) await alertOwner(result.alert);
  if (result.order) {
    const order = result.order;
    await alertOwner(`Naya order ${order.orderNumber}\n${order.product.name} size ${order.size}\n${order.name} ${order.phone}\n${order.city} ${order.address}\nChannel ${channel}`);
  }
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];
    if (mode === "subscribe" && token === process.env.META_VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).send("Forbidden");
  }

  if (req.method !== "POST") return res.status(405).send("Method not allowed");

  const rawBody = await readRawBody(req);
  if (!validSignature(rawBody, req.headers["x-hub-signature-256"])) {
    return res.status(403).send("Bad signature");
  }

  let payload;
  try {
    payload = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return res.status(400).send("Bad JSON");
  }

  try {
    if (payload.object === "whatsapp_business_account") {
      for (const entry of payload.entry || []) {
        for (const change of entry.changes || []) {
          for (const message of change.value?.messages || []) {
            if (message.type === "text" && message.text?.body) {
              await handleResult("WhatsApp", message.from, message.text.body, sendWhatsApp);
            }
          }
        }
      }
    }

    if (payload.object === "page" || payload.object === "instagram") {
      const isInstagram = payload.object === "instagram";
      for (const entry of payload.entry || []) {
        for (const event of entry.messaging || []) {
          if (event.message?.is_echo) continue;
          const text = event.message?.text;
          const senderId = event.sender?.id;
          if (text && senderId) {
            await handleResult(isInstagram ? "Instagram" : "Facebook", senderId, text, isInstagram ? sendInstagram : sendMessenger);
          }
        }
      }
    }
  } catch (error) {
    console.error(error);
  }

  return res.status(200).send("EVENT_RECEIVED");
}
