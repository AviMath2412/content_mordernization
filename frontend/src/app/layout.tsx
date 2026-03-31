// frontend/app/layout.tsx
import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI Guard — Content Moderator',
  description: 'AI-powered real-time content moderation for toxic, spam, or harmful text',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${inter.className} bg-gray-900 text-gray-100 min-h-screen`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}