import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import { AuthProvider } from "@/context/AuthContext";
import { Suspense } from 'react'
import { ToastContainer } from '@/components/ui/Toast'
import { Loader } from "@/components/ui/Loader";


export const metadata: Metadata = {
  title: "HotelManage",
  description: "System de gestion hotelier via IoT",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={` antialiased`}>
        <AuthProvider>
           <Suspense fallback={<Loader />}>
            {children}
          </Suspense>
            <ToastContainer />
        </AuthProvider>
      </body>
    </html>
  );
}