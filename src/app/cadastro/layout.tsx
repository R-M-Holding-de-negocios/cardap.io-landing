import LandingThemeProvider from '@/components/public/LandingThemeProvider';
import Navbar from '@/components/public/Navbar';
import Footer from '@/components/public/Footer';

export default function RegistrationLayout({ children }: { children: React.ReactNode }) {
  return <LandingThemeProvider><Navbar />{children}<Footer /></LandingThemeProvider>;
}
