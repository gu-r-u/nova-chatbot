import "./globals.css";

export const metadata = {
  title: "NOVA — General Knowledge Chatbot",
  description: "A brilliant AI assistant for general knowledge, powered by Claude.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
