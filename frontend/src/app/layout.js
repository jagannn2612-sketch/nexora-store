import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '../context/StoreContext';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'] });

export const metadata = {
  title: 'Nexora | Electronics Store — Tamil Nadu',
  description: 'Premium earbuds, smartwatches, and electronics delivered across Tamil Nadu.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${jakarta.className} bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300`}>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
