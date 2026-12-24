import './globals.css';

export const metadata = {
  title: 'Sales Agent Dashboard | Syeda Qurrat ul Ain',
  description: 'Connect Shopify, WhatsApp, Facebook, Instagram and TikTok sales agents from one dashboard.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
