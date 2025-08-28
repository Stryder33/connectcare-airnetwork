export const metadata = {
  title: "Care Connect Air Network — RFQ Pilot",
  description: "Request → Bid → Award",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="text-slate-800">{children}</body>
    </html>
  );
}
