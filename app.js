const products = [
  { id: 1, name: "Pink Kurti", price: 3499, sizes: ["Small", "Medium", "Large"], stock: 14, color: "Pink", fabric: "Lawn", delivery: "3 to 5 din" },
  { id: 2, name: "Blue Embroidered Suit", price: 6499, sizes: ["Small", "Medium", "Large", "XL"], stock: 8, color: "Blue", fabric: "Chiffon", delivery: "3 to 5 din" },
  { id: 3, name: "White Cotton Kurta", price: 2999, sizes: ["Small", "Medium", "Large"], stock: 20, color: "White", fabric: "Cotton", delivery: "2 to 4 din" },
  { id: 4, name: "Black Abaya", price: 5499, sizes: ["Medium", "Large", "XL"], stock: 6, color: "Black", fabric: "Nida", delivery: "4 to 6 din" },
  { id: 5, name: "Green Lawn 2 Piece", price: 4499, sizes: ["Small", "Medium", "Large"], stock: 11, color: "Green", fabric: "Lawn", delivery: "3 to 5 din" },
  { id: 6, name: "Red Festive Dress", price: 8999, sizes: ["Small", "Medium"], stock: 4, color: "Red", fabric: "Organza", delivery: "5 to 7 din" },
  { id: 7, name: "Beige Co Ord Set", price: 4999, sizes: ["Small", "Medium", "Large", "XL"], stock: 9, color: "Beige", fabric: "Crepe", delivery: "3 to 5 din" },
  { id: 8, name: "Yellow Summer Frock", price: 3999, sizes: ["Small", "Medium", "Large"], stock: 13, color: "Yellow", fabric: "Cambric", delivery: "2 to 4 din" },
  { id: 9, name: "Purple Velvet Shawl", price: 2599, sizes: ["Free Size"], stock: 17, color: "Purple", fabric: "Velvet", delivery: "2 to 4 din" },
  { id: 10, name: "Maroon Winter Suit", price: 7499, sizes: ["Medium", "Large", "XL"], stock: 5, color: "Maroon", fabric: "Khaddar", delivery: "4 to 6 din" }
];

const catalog = document.getElementById("catalog");
const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("chatInput");
const ordersBox = document.getElementById("orders");
const orderCount = document.getElementById("orderCount");
const channelLabel = document.getElementById("channelLabel");

let channel = "WhatsApp";
let selectedProduct = products[0];
let orderStep = null;
let draftOrder = {};
let orders = [];

function money(value) {
  return "Rs. " + value.toLocaleString("en-PK");
}

function renderCatalog() {
  catalog.innerHTML = products.map((product) => `
    <article class="product">
      <div>
        <strong>${product.name}</strong>
        <small>${product.fabric} · ${product.sizes.join(", ")} · Stock ${product.stock}</small>
      </div>
      <div class="price">${money(product.price)}</div>
    </article>
  `).join("");
}

function addMessage(text, who = "agent") {
  const bubble = document.createElement("div");
  bubble.className = "msg " + who;
  bubble.textContent = text;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
}

function findProduct(text) {
  const lower = text.toLowerCase();
  return products.find((product) => {
    const words = product.name.toLowerCase().split(" ");
    return lower.includes(product.name.toLowerCase()) || lower.includes(product.color.toLowerCase()) || words.some((word) => word.length > 4 && lower.includes(word));
  });
}

function productSummary(product) {
  return `${product.name} ki price ${money(product.price)} hai. Fabric ${product.fabric} hai. Sizes ${product.sizes.join(", ")} available hain. Stock mein ${product.stock} pieces hain. Delivery ${product.delivery} mein ho jati hai.`;
}

function startOrder(product) {
  selectedProduct = product || selectedProduct;
  draftOrder = { product: selectedProduct };
  orderStep = "size";
  return `Bohat acha. ${selectedProduct.name} order karte hain. Pehle size bata dein. Available sizes hain ${selectedProduct.sizes.join(", ")}.`;
}

function renderOrders() {
  orderCount.textContent = orders.length + (orders.length === 1 ? " order" : " orders");
  if (!orders.length) {
    ordersBox.innerHTML = '<p class="empty">Abhi koi order nahi. Chat mein order karke dekhein.</p>';
    return;
  }
  ordersBox.innerHTML = orders.map((order) => `
    <article class="order">
      <strong>${order.number}</strong><br>
      ${order.product.name} · Size ${order.size}<br>
      ${order.name} · ${order.phone}<br>
      ${order.city} · ${order.address}<br>
      Total ${money(order.product.price)} · Cash on delivery<br>
      Channel ${order.channel}
    </article>
  `).join("");
}

function handleOrderStep(text) {
  const clean = text.trim();
  if (orderStep === "size") {
    const size = selectedProduct.sizes.find((item) => clean.toLowerCase().includes(item.toLowerCase())) || clean;
    draftOrder.size = size;
    orderStep = "name";
    return "Shukriya. Ab apna poora naam bata dein.";
  }
  if (orderStep === "name") {
    draftOrder.name = clean;
    orderStep = "phone";
    return "Ab apna mobile number bata dein jis par delivery team call karegi.";
  }
  if (orderStep === "phone") {
    draftOrder.phone = clean;
    orderStep = "city";
    return "Apna sheher bata dein.";
  }
  if (orderStep === "city") {
    draftOrder.city = clean;
    orderStep = "address";
    return "Ab poora address bata dein, ghar number aur area ke sath.";
  }
  if (orderStep === "address") {
    draftOrder.address = clean;
    orderStep = "confirm";
    return `Order ka khulasa ye hai.\nProduct ${draftOrder.product.name}\nSize ${draftOrder.size}\nPrice ${money(draftOrder.product.price)}\nNaam ${draftOrder.name}\nNumber ${draftOrder.phone}\nSheher ${draftOrder.city}\nAddress ${draftOrder.address}\nPayment cash on delivery\n\nAgar sab theek hai to confirm likh dein.`;
  }
  if (orderStep === "confirm") {
    if (/confirm|yes|haan|han|theek|ok/i.test(clean)) {
      const order = { ...draftOrder, channel, number: "ORDER-" + (1001 + orders.length) };
      orders.unshift(order);
      renderOrders();
      orderStep = null;
      draftOrder = {};
      return `Mubarak ho. Aap ka order book ho gaya hai. Order number ${order.number} hai. Store team jald call karke confirm karegi. Payment delivery par cash dein.`;
    }
    orderStep = null;
    draftOrder = {};
    return "Theek hai, order confirm nahi kiya. Aap dobara order karna chahein to product ka naam likh dein.";
  }
  return null;
}

function agentReply(text) {
  const lower = text.toLowerCase();
  const orderReply = orderStep ? handleOrderStep(text) : null;
  if (orderReply) return orderReply;

  const product = findProduct(text);
  if (product) selectedProduct = product;

  if (/order|book|buy|chahiye|lena|mangwana/.test(lower)) {
    return startOrder(product || selectedProduct);
  }
  if (/delivery|deliver|kitne din|shipping/.test(lower)) {
    return `Delivery aam taur par ${selectedProduct.delivery} mein ho jati hai. Karachi mein aksar jaldi ho jati hai. Delivery charges order confirm karte waqt store team bata degi.`;
  }
  if (/exchange|return|wapas|change/.test(lower)) {
    return "Exchange size issue par ho sakta hai agar product unused ho aur tag laga ho. Is sawal par main store team ko bhi alert bhej raha hoon taake woh exact policy confirm kar dein.";
  }
  if (/size|medium|small|large|xl/.test(lower)) {
    return `${selectedProduct.name} mein sizes ${selectedProduct.sizes.join(", ")} available hain. Aap ko konsa size chahiye? Order karna ho to order likh dein.`;
  }
  if (/price|qeemat|kitne|rate|cost/.test(lower) || product) {
    return productSummary(selectedProduct) + "\n\nOrder karna ho to bas order likh dein.";
  }
  if (/assalam|salam|hello|hi/.test(lower)) {
    return "Walaikum assalam. Main store ka sales agent hoon. Aap product ki price, size, fabric ya delivery pooch sakti hain. Order bhi yahin book ho jayega.";
  }
  return "Ye sawal catalog mein nahi hai, is liye main ghalat jawab nahi doon ga. Main ne store team ko alert bhej diya hai. Aap product ka naam likh dein to main price, size aur stock bata deta hoon.";
}

function send(text) {
  const clean = text.trim();
  if (!clean) return;
  addMessage(clean, "customer");
  window.setTimeout(() => addMessage(agentReply(clean), "agent"), 350);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  send(input.value);
  input.value = "";
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => send(button.dataset.prompt));
});

document.querySelectorAll(".channel").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".channel").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    channel = button.dataset.channel;
    channelLabel.textContent = channel + " demo chat";
    addMessage(`Ab aap ${channel} demo mein hain. Asal setup mein yehi agent ${channel} par jawab dega.`, "agent");
  });
});

renderCatalog();
renderOrders();
addMessage("Assalam o alaikum. Main Demo Clothing Store ka sales agent hoon.\nAap mujh se product ki price, size, fabric aur delivery pooch sakti hain. Order bhi yahin book ho jayega.\n\nTry karein. Pink kurti ki price kya hai?");
