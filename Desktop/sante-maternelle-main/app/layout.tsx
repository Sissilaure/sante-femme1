import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kénéya – Santé maternelle & infantile',
  description:
    'Numérisation des carnets, suivi grossesse, conseils proactifs et assistant IA pour la santé maternelle et infantile.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-gray-50 text-gray-900">{children}</body>
    </html>
  );
}