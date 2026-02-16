import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Toaster } from 'sonner';


export const metadata = {
  title: "DocMaster - AI-Powered PDF Knowledge Base",
  description: "Transform your PDFs into intelligent, searchable knowledge with AI-powered RAG technology",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
