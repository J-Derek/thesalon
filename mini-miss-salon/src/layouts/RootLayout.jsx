import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';
import ScrollToTop from '../components/ScrollToTop';
import DevModeBanner from '../components/DevModeBanner';

const RootLayout = ({ children }) => (
  <>
    <ScrollToTop />
    <div className="flex flex-col min-h-screen bg-bg">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <WhatsAppButton />
      <DevModeBanner />
      <Footer />
    </div>
  </>
);

export default RootLayout;
