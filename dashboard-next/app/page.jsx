'use client';

import { useMemo, useState } from 'react';

const initialPlatforms = [
  { id: 'shopify', name: 'Shopify', icon: 'S', cls: 'shop', desc: 'Catalog, stock, new products and draft orders.', status: 'connected', agent: 'Shopify Agent', queue: '2 jobs' },
  { id: 'whatsapp', name: 'WhatsApp', icon: 'W', cls: 'wa', desc: 'Customer replies, orders and owner alerts.', status: 'connected', agent: 'WhatsApp Agent', queue: '5 messages' },
  { id: 'facebook', name: 'Facebook', icon: 'f', cls: 'fb', desc: 'Page posts, Messenger and comments.', status: 'waiting', agent: 'Facebook Agent', queue: 'Permission pending' },
  { id: 'instagram', name: 'Instagram', icon: '◎', cls: 'ig', desc: 'Posts, DMs, comments and checkout links.', status: 'waiting', agent: 'Instagram Agent', queue: 'Permission pending' },
  { id: 'tiktok', name: 'TikTok', icon: '♪', cls: 'tt', desc: 'Product videos, comments and store traffic.', status: 'off', agent: 'TikTok Agent', queue: 'Not connected' }
];

const views = [
  ['overview', 'Overview'],
  ['connect', 'Connect platforms'],
  ['agents', 'Agents'],
  ['orders', 'Orders'],
  ['conversations', 'Conversations'],
  ['guardrails', 'Guardrails and tokens'],
  ['settings', 'Settings']
];

function statusText(status) {
  if (status === 'connected') return 'Connected';
  if (status === 'waiting') return 'Permission needed';
  return 'Not connected';
}

function statusClass(status) {
  if (status === 'connected') return 'status on';
  if (status === 'waiting') return 'status wait';
  return 'status';
}

export default function Home() {
  const [authMode, setAuthMode] = useState('signup');
  const [signedIn, setSignedIn] = useState(false);
  const [view, setView] = useState('overview');
  const [platforms, setPlatforms] = useState(initialPlatforms);
  const [toast, setToast] = useState('');
  const [toolQuestion, setToolQuestion] = useState('Is the pink kurti available in medium? I want to order');
  const [toolOutput, setToolOutput] = useState('input_guardrail: waiting\ntool_call: search_product\ntool_call: check_stock\noutput_guardrail: waiting');
  const [form, setForm] = useState({ name: 'Syeda', store: 'Demo Clothing Store', email: 'owner@demostore.pk', password: 'demo-password' });

  const connectedCount = useMemo(() => platforms.filter((p) => p.status === 'connected').length, [platforms]);

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(''), 4200);
  }

  function submitAuth(event) {
    event.preventDefault();
    setSignedIn(true);
    showToast(authMode === 'signup'
      ? 'Account created. Start in Connect platforms to connect your accounts.'
      : 'Welcome back. Start in Connect platforms to connect your accounts.');
  }

  function connectPlatform(id) {
    setPlatforms((items) => items.map((item) => {
      if (item.id !== id) return item;
      if (item.status === 'connected') {
        showToast(item.name + ' is already connected. In production, disconnect and permission settings will appear here.');
        return item;
      }
      showToast(item.name + ' connected in demo mode. In production, the official permission page will open.');
      return { ...item, status: 'connected', queue: 'Queue ready' };
    }));
  }

  function toggleAgent(id, checked) {
    setPlatforms((items) => items.map((item) => item.id === id ? { ...item, status: checked ? 'connected' : 'off' } : item));
    const platform = platforms.find((item) => item.id === id);
    showToast(platform.agent + (checked ? ' turned on.' : ' turned off.'));
  }

  function testTools() {
    const q = toolQuestion.toLowerCase();
    const tools = ['search_product', 'check_stock'];
    if (q.includes('order')) tools.push('create_checkout_link', 'create_draft_order', 'alert_owner');
    if (q.includes('delivery')) tools.push('get_delivery_policy');
    setToolOutput([
      'input_guardrail: pass',
      'intent: product question',
      ...tools.map((tool) => 'tool_call: ' + tool),
      'output_guardrail: price and stock match the catalog',
      'reply: response will be sent to the customer'
    ].join('\n'));
    showToast('Workflow test complete. The agent used only approved tools.');
  }

  if (!signedIn) {
    const signup = authMode === 'signup';
    return (
      <section className="login">
        <div className="login-art">
          <div className="logo">Sales<span>Agent</span> by Syeda</div>
          <div>
            <h1>One agent for every platform. One shared store brain.</h1>
            <p>Products from Shopify. Posts, replies, orders and owner alerts across WhatsApp, Facebook, Instagram and TikTok. Clients connect only the platforms they want.</p>
            <div className="badges"><span>Shopify</span><span>WhatsApp</span><span>Facebook</span><span>Instagram</span><span>TikTok</span></div>
          </div>
          <p>Clients never share their password. Each platform uses its official permission flow.</p>
        </div>
        <div className="login-box">
          <form className="login-card" onSubmit={submitAuth}>
            <h2>{signup ? 'Create your account' : 'Welcome back'}</h2>
            <p className="muted">{signup ? 'New here? Sign up first, then connect your store platforms.' : 'Already have an account? Sign in to your store dashboard.'}</p>
            <div className="auth-tabs" role="tablist" aria-label="Account">
              <button type="button" className={signup ? 'active' : ''} onClick={() => setAuthMode('signup')}>Sign up</button>
              <button type="button" className={!signup ? 'active' : ''} onClick={() => setAuthMode('signin')}>Sign in</button>
            </div>
            {signup && (
              <>
                <label htmlFor="ownerName">Your name</label>
                <input id="ownerName" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" required />
              </>
            )}
            <label htmlFor="store">Store name</label>
            <input id="store" value={form.store} onChange={(e) => setForm({ ...form, store: e.target.value })} autoComplete="organization" required />
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" required />
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete={signup ? 'new-password' : 'current-password'} required />
            <button className="btn full" type="submit">{signup ? 'Create account and open dashboard' : 'Sign in and open dashboard'}</button>
            <p className="auth-switch">
              {signup ? 'Already have an account? ' : 'New here? '}
              <button type="button" onClick={() => setAuthMode(signup ? 'signin' : 'signup')}>{signup ? 'Sign in' : 'Create an account'}</button>
            </p>
            <div className="note"><strong>Demo account.</strong> The production version will include secure accounts, email verification and store roles. No real password is saved here.</div>
          </form>
        </div>
        {toast && <div className="toast" style={{ display: 'block' }}>{toast}</div>}
      </section>
    );
  }

  return (
    <div className="app" style={{ display: 'grid' }}>
      <aside className="side">
        <div className="logo">Sales<span>Agent</span> by Syeda</div>
        <div className="store"><strong>{form.store || 'Demo Clothing Store'}</strong><p>Shared Sales Brain connected<br />Catalog and policies in one place</p></div>
        <nav className="nav">
          {views.map(([id, label]) => (
            <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>{label}</button>
          ))}
        </nav>
        <div className="side-foot">Every platform has its own queue, so heavy traffic on one channel never blocks another.
          <button className="btn secondary signout" onClick={() => setSignedIn(false)}>Sign out</button>
        </div>
      </aside>

      <main className="main">
        {view === 'overview' && (
          <section>
            <div className="top"><div><h1>Store overview</h1><p>Turn shoppers who stop before checkout into confirmed sales. Control posts, replies, orders and owner alerts from one place.</p></div><span className="pill"><i className="dot" /> Sales Brain online · {connectedCount} connected</span></div>
            <div className="grid stats">
              <div className="card stat"><span>Replies today</span><strong>128</strong><span>WhatsApp, Instagram, Facebook</span></div>
              <div className="card stat"><span>Agent orders</span><strong>17</strong><span>Rs. 58,430 in sales</span></div>
              <div className="card stat"><span>Stalled shoppers</span><strong>31</strong><span>Ready for follow up</span></div>
              <div className="card stat"><span>Human approval</span><strong>4</strong><span>Complex questions with your team</span></div>
            </div>
            <div className="grid two" style={{ marginTop: 20 }}>
              <div className="card"><h2>Message workflow</h2><div className="flow">
                {[
                  ['The platform agent receives the message', 'Each WhatsApp, Facebook, Instagram and TikTok queue runs separately.'],
                  ['Input guardrail check', 'Spam, fraud, card details and rule breaking requests are blocked.'],
                  ['Tool calling', 'Product, stock, delivery, checkout links and draft orders come from Shopify.'],
                  ['Output guardrail check', 'Price, discounts, promises and private information are verified.'],
                  ['Reply and owner alert', 'The customer gets a reply. When an order is confirmed, the owner receives the details on WhatsApp.']
                ].map(([title, text], index) => (
                  <div className="step" key={title}><div className="num">{index + 1}</div><div><strong>{title}</strong><p>{text}</p></div></div>
                ))}
              </div></div>
              <div className="card"><h2>Token budget</h2><p className="muted">Simple questions are answered from the catalog and rules. The AI model handles complex questions.</p>
                <strong>42,800 / 100,000 tokens</strong><div className="meter"><i style={{ width: '43%' }} /></div>
                <div className="list">
                  <div className="row"><div><strong>Rule based replies</strong><p>Price, size, stock and delivery</p></div><span className="tag green">71%</span></div>
                  <div className="row"><div><strong>AI model replies</strong><p>Complex and unclear questions</p></div><span className="tag blue">29%</span></div>
                  <div className="row"><div><strong>Cache</strong><p>Product data is not requested again and again</p></div><span className="tag">On</span></div>
                </div>
              </div>
            </div>
          </section>
        )}

        {view === 'connect' && (
          <section>
            <div className="top"><div><h1>Connect platforms</h1><p>Connect only the platforms you want. We never ask for your password here. Sign in and approve access on the official platform page.</p></div><span className="pill">Demo connect mode</span></div>
            <div className="grid three">
              {platforms.map((platform) => (
                <article className="card" key={platform.id}>
                  <div className="agent-head"><div className={'icon ' + platform.cls}>{platform.icon}</div><span className={statusClass(platform.status)}>{statusText(platform.status)}</span></div>
                  <h2>{platform.name}</h2><p className="muted">{platform.desc}</p>
                  <p><strong>{platform.agent}</strong><br /><span className="muted">{platform.queue}</span></p>
                  <button className={'btn full' + (platform.status === 'connected' ? ' secondary' : '')} onClick={() => connectPlatform(platform.id)}>{platform.status === 'connected' ? 'Connected' : 'Connect'}</button>
                </article>
              ))}
            </div>
            <div className="note"><strong>In production,</strong> these buttons will open the official Shopify, Meta and TikTok permission pages. Tokens will be stored securely on the server and never shown in the dashboard.</div>
          </section>
        )}

        {view === 'agents' && (
          <section>
            <div className="top"><div><h1>Platform agents</h1><p>Every agent works independently, while all of them use the shared Sales Brain for price, stock and policy.</p></div></div>
            <div className="grid three">
              {platforms.map((platform) => (
                <article className="card" key={platform.id}>
                  <div className="agent-head"><div className={'icon ' + platform.cls}>{platform.icon}</div><span className={statusClass(platform.status)}>{platform.status === 'connected' ? 'Agent on' : 'Agent off'}</span></div>
                  <h2>{platform.agent}</h2><p className="muted">{platform.desc}</p>
                  <div className="row"><div><strong>Separate queue</strong><p>{platform.queue}</p></div><label className="switch"><input type="checkbox" checked={platform.status === 'connected'} onChange={(e) => toggleAgent(platform.id, e.target.checked)} /><span className="track" /></label></div>
                  <div className="row"><div><strong>Shared Sales Brain</strong><p>Price, stock and policy from one source</p></div><span className="tag green">Connected</span></div>
                </article>
              ))}
            </div>
          </section>
        )}

        {view === 'orders' && (
          <section>
            <div className="top"><div><h1>Orders</h1><p>Orders confirmed by the agent. In a live store, these will sync with Shopify draft orders.</p></div></div>
            <div className="card"><table><thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Channel</th><th>Total</th><th>Status</th></tr></thead><tbody>
              <tr><td><strong>ORDER-1001</strong></td><td>Ayesha Khan<br /><span className="muted">Karachi</span></td><td>Pink Kurti, Medium</td><td><span className="tag green">WhatsApp</span></td><td>Rs. 3,499</td><td><span className="tag green">Confirmed</span></td></tr>
              <tr><td><strong>ORDER-1002</strong></td><td>Fatima Noor<br /><span className="muted">Lahore</span></td><td>Blue Dress, Small</td><td><span className="tag blue">Instagram</span></td><td>Rs. 4,299</td><td><span className="tag green">Confirmed</span></td></tr>
              <tr><td><strong>ORDER-1003</strong></td><td>Mahnoor Ali<br /><span className="muted">Islamabad</span></td><td>White Kurta, Large</td><td><span className="tag">Facebook</span></td><td>Rs. 2,999</td><td><span className="tag orange">Address pending</span></td></tr>
            </tbody></table></div>
          </section>
        )}

        {view === 'conversations' && (
          <section>
            <div className="top"><div><h1>Conversations</h1><p>Every platform conversation in one place. Complex questions go to human approval.</p></div></div>
            <div className="card list">
              <div className="row"><div><strong>Ayesha Khan · WhatsApp</strong><p>Pink kurti, medium, order confirmed.</p></div><span className="tag green">Order</span></div>
              <div className="row"><div><strong>Fatima Noor · Instagram</strong><p>Asked for the size guide. The agent replied from the catalog.</p></div><span className="tag blue">Reply sent</span></div>
              <div className="row"><div><strong>Zainab Tariq · Facebook</strong><p>Exchange complaint sent to the team.</p></div><span className="tag orange">Human approval</span></div>
              <div className="row"><div><strong>Hira Shah · TikTok</strong><p>Asked for the price. Received the store link and WhatsApp option.</p></div><span className="tag">Reply sent</span></div>
            </div>
          </section>
        )}

        {view === 'guardrails' && (
          <section>
            <div className="top"><div><h1>Guardrails and tokens</h1><p>The agent can act, but only within clear limits. Price, discounts, refunds and private data are checked strictly.</p></div></div>
            <div className="grid three">
              <div className="card"><h2>Input guardrails</h2><div className="list">
                <div className="row"><div><strong>Block spam</strong><p>Bots and unwanted messages</p></div><span className="tag green">On</span></div>
                <div className="row"><div><strong>Cards and OTP</strong><p>The agent never asks for them</p></div><span className="tag green">On</span></div>
                <div className="row"><div><strong>Rule breaking</strong><p>Customers cannot force the agent to break rules</p></div><span className="tag green">On</span></div>
              </div></div>
              <div className="card"><h2>Output guardrails</h2><div className="list">
                <div className="row"><div><strong>Catalog price</strong><p>Every price matches Shopify</p></div><span className="tag green">On</span></div>
                <div className="row"><div><strong>False promises</strong><p>Discount and delivery checks</p></div><span className="tag green">On</span></div>
                <div className="row"><div><strong>Order confirmation</strong><p>Customer approval is required</p></div><span className="tag green">On</span></div>
              </div></div>
              <div className="card"><h2>Tool guardrails</h2><div className="list">
                <div className="row"><div><strong>Allowed tools</strong><p>Only approved actions</p></div><span className="tag green">On</span></div>
                <div className="row"><div><strong>Refunds and discounts</strong><p>Owner approval required</p></div><span className="tag orange">Approval</span></div>
                <div className="row"><div><strong>Paid ads</strong><p>Never without budget approval</p></div><span className="tag orange">Approval</span></div>
              </div></div>
            </div>
            <div className="card" style={{ marginTop: 20 }}><h2>Tool calling test</h2><p className="muted">Write a question to see which tools the agent will use.</p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><input value={toolQuestion} onChange={(e) => setToolQuestion(e.target.value)} style={{ flex: 1, minWidth: 260 }} /><button className="btn" onClick={testTools}>Test workflow</button></div>
              <div className="code" style={{ marginTop: 18 }}>{toolOutput}</div>
            </div>
          </section>
        )}

        {view === 'settings' && (
          <section>
            <div className="top"><div><h1>Agent settings</h1><p>Set your store policy once. Every platform agent will use it.</p></div></div>
            <div className="grid two">
              <div className="card"><h2>Store policy</h2>
                <label>Delivery time</label><input defaultValue="3 to 5 working days" />
                <label>Cash on delivery</label><select defaultValue="Available"><option>Available</option><option>Not available</option></select>
                <label>Exchange policy</label><textarea rows="4" defaultValue="Size exchange is available within 7 days for unused products." />
                <button className="btn full" onClick={() => showToast('Settings saved. Every platform agent will now use this policy.')}>Save settings</button>
              </div>
              <div className="card"><h2>Approval rules</h2><div className="list">
                {[['New social post', 'Owner reviews before posting'], ['Give discounts', 'Agent cannot discount on its own'], ['Complaints', 'Send to a human immediately'], ['Paid ads', 'Budget approval required']].map(([title, text]) => (
                  <div className="row" key={title}><div><strong>{title}</strong><p>{text}</p></div><label className="switch"><input type="checkbox" defaultChecked /><span className="track" /></label></div>
                ))}
              </div></div>
            </div>
          </section>
        )}
      </main>

      <nav className="mobilebar">
        {views.map(([id, label]) => (
          <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>{label.replace(' platforms', '').replace(' and tokens', '')}</button>
        ))}
      </nav>
      {toast && <div className="toast" style={{ display: 'block' }}>{toast}</div>}
    </div>
  );
}
