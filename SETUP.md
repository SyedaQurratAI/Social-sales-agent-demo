# Real setup guide

Webhook URL for all three channels:

https://social-sales-agent-demo.vercel.app/api/webhook

## Pehle ye samajh lein

Code real hai. Lekin Instagram, Facebook aur WhatsApp kisi ke account se khud connect nahi hote. Har store owner ko apne Meta account se permission deni hoti hai. Token chat mein kabhi na bhejein. Token Vercel ke environment variables mein lagega.

## Meta app

1. developers.facebook.com par jayein.
2. My Apps mein Create App karein.
3. App ka naam Social Sales Agent rakhein.
4. App mein WhatsApp, Messenger aur Instagram products add karein.
5. App Secret copy karke Vercel mein META_APP_SECRET lagayein.
6. META_VERIFY_TOKEN wohi rakhein jo Vercel mein set hai.

## WhatsApp

1. Meta app mein WhatsApp API Setup kholein.
2. Test number se pehle test karein. Apna number recipient mein add karein.
3. Phone Number ID copy karke Vercel mein WHATSAPP_PHONE_NUMBER_ID lagayein.
4. Access token Vercel mein WHATSAPP_ACCESS_TOKEN lagayein.
5. Webhook URL upar wala lagayein aur messages field subscribe karein.
6. Asal store ke liye apna business number add karein aur Meta verification poori karein.
7. Owner ka number OWNER_WHATSAPP_NUMBER mein lagayein taake order alert jaye.

Customer pehle message kare to 24 ghante tak free text jawab ja sakta hai. Us ke baad approved template lagega.

## Facebook Messenger

1. Store ka Facebook Page Meta app se connect karein.
2. Page Access Token bana kar Vercel mein FACEBOOK_PAGE_ACCESS_TOKEN lagayein.
3. Webhook URL upar wala lagayein.
4. messages aur messaging_postbacks fields subscribe karein.
5. Page ko app se subscribe karein.

## Instagram

1. Instagram account professional hona chahiye, business ya creator.
2. Instagram ko Facebook Page se link karein.
3. Meta app mein Instagram messaging setup karein.
4. Instagram Account ID Vercel mein INSTAGRAM_ACCOUNT_ID lagayein.
5. Token Vercel mein INSTAGRAM_ACCESS_TOKEN lagayein.
6. Webhook URL upar wala lagayein aur messages field subscribe karein.

App development mode mein sirf tester accounts jawab payenge. Sab customers ke liye Meta App Review aur advanced access chahiye hoga. Privacy policy URL bhi chahiye hoga.

## Shopify

1. Shopify admin mein custom app banayein.
2. Products parhne aur draft orders banane ki permission dein.
3. Store domain Vercel mein SHOPIFY_STORE_DOMAIN lagayein, jaise store.myshopify.com.
4. Admin token Vercel mein SHOPIFY_ADMIN_TOKEN lagayein.

Shopify connect ho jaye to agent asal products, price aur stock se jawab dega aur order Shopify draft order banega. Shopify na ho to demo catalog chalega.

## Test order

1. WhatsApp test number par likhein, pink kurti ki price kya hai.
2. Phir likhein, mujhe order karna hai.
3. Size, naam, number, sheher aur address dein.
4. Confirm likhein.
5. Owner number par order alert aana chahiye.

## Session note

Abhi session server memory mein hai. Zyada customers ke liye database ya Redis lagana hoga taake order flow beech mein na toote.
