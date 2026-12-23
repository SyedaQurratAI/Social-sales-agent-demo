import { createShopifyDraftOrder, getProducts } from "./catalog.js";

const sessions = globalThis.__salesAgentSessions || new Map();
globalThis.__salesAgentSessions = sessions;

function money(value) {
  return "Rs. " + Number(value || 0).toLocaleString("en-PK");
}

function findProduct(products, text) {
  const lower = text.toLowerCase();
  return products.find((product) => {
    const words = product.name.toLowerCase().split(/\s+/);
    return lower.includes(product.name.toLowerCase()) ||
      (product.color && lower.includes(product.color.toLowerCase())) ||
      words.some((word) => word.length > 4 && lower.includes(word));
  });
}

function summary(product) {
  return `${product.name} ki price ${money(product.price)} hai. ${product.fabric ? `Fabric ${product.fabric} hai. ` : ""}Sizes ${product.sizes.join(", ")} available hain. Stock mein ${product.stock} pieces hain. Delivery ${product.delivery} mein ho jati hai.`;
}

async function handleOrder(session, text, channel) {
  const clean = text.trim();
  if (session.step === "size") {
    session.draft.size = session.product.sizes.find((size) => clean.toLowerCase().includes(size.toLowerCase())) || clean;
    session.step = "name";
    return "Shukriya. Ab apna poora naam bata dein.";
  }
  if (session.step === "name") {
    session.draft.name = clean;
    session.step = "phone";
    return "Ab apna mobile number bata dein jis par delivery team call karegi.";
  }
  if (session.step === "phone") {
    session.draft.phone = clean;
    session.step = "city";
    return "Apna sheher bata dein.";
  }
  if (session.step === "city") {
    session.draft.city = clean;
    session.step = "address";
    return "Ab poora address bata dein, ghar number aur area ke sath.";
  }
  if (session.step === "address") {
    session.draft.address = clean;
    session.step = "confirm";
    const draft = session.draft;
    return `Order ka khulasa ye hai.\nProduct ${session.product.name}\nSize ${draft.size}\nPrice ${money(session.product.price)}\nNaam ${draft.name}\nNumber ${draft.phone}\nSheher ${draft.city}\nAddress ${draft.address}\nPayment cash on delivery\n\nAgar sab theek hai to confirm likh dein.`;
  }
  if (session.step === "confirm") {
    if (!/confirm|yes|haan|han|theek|ok/i.test(clean)) {
      session.step = null;
      session.draft = {};
      return "Theek hai, order confirm nahi kiya. Dobara order karna ho to product ka naam likh dein.";
    }
    const order = { ...session.draft, product: session.product, channel };
    const draftName = await createShopifyDraftOrder(order);
    const orderNumber = draftName || ("ORDER-" + Date.now().toString().slice(-6));
    session.step = null;
    session.draft = {};
    session.lastOrder = { ...order, orderNumber };
    return {
      text: `Mubarak ho. Aap ka order book ho gaya hai. Order number ${orderNumber} hai. Store team jald call karke confirm karegi. Payment delivery par cash dein.`,
      order: { ...order, orderNumber }
    };
  }
  return null;
}

export async function agentReply({ channel, userId, text }) {
  const key = `${channel}:${userId}`;
  const session = sessions.get(key) || { product: null, step: null, draft: {} };
  sessions.set(key, session);
  const products = await getProducts();
  if (!session.product) session.product = products[0];

  if (session.step) {
    const result = await handleOrder(session, text, channel);
    if (result) return typeof result === "string" ? { text: result } : result;
  }

  const lower = text.toLowerCase();
  const product = findProduct(products, text);
  if (product) session.product = product;

  if (/order|book|buy|chahiye|lena|mangwana/.test(lower)) {
    session.draft = {};
    session.step = "size";
    return { text: `Bohat acha. ${session.product.name} order karte hain. Pehle size bata dein. Available sizes hain ${session.product.sizes.join(", ")}.` };
  }
  if (/delivery|deliver|kitne din|shipping/.test(lower)) {
    return { text: `Delivery aam taur par ${session.product.delivery} mein ho jati hai. Delivery charges order confirm karte waqt store team bata degi.` };
  }
  if (/exchange|return|wapas|change/.test(lower)) {
    return { text: "Exchange size issue par ho sakta hai agar product unused ho aur tag laga ho. Main store team ko alert bhej raha hoon taake woh exact policy confirm kar dein.", alert: `Exchange sawal ${channel} par aaya hai. Customer ${userId}. Message ${text}` };
  }
  if (/size|medium|small|large|xl/.test(lower)) {
    return { text: `${session.product.name} mein sizes ${session.product.sizes.join(", ")} available hain. Order karna ho to order likh dein.` };
  }
  if (/price|qeemat|kitne|rate|cost/.test(lower) || product) {
    return { text: summary(session.product) + "\n\nOrder karna ho to bas order likh dein." };
  }
  if (/assalam|salam|hello|hi/.test(lower)) {
    return { text: "Walaikum assalam. Main store ka sales agent hoon. Aap product ki price, size, fabric ya delivery pooch sakti hain. Order bhi yahin book ho jayega." };
  }
  return {
    text: "Ye sawal catalog mein nahi hai, is liye main ghalat jawab nahi doon ga. Main ne store team ko alert bhej diya hai. Product ka naam likh dein to main price, size aur stock bata deta hoon.",
    alert: `Agent ko jawab nahi mila. Channel ${channel}. Customer ${userId}. Message ${text}`
  };
}
