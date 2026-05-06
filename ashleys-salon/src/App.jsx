import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Services from './components/Services'
import Gallery from './components/Gallery'
import BookSection from './components/BookSection'
import Contact from './components/Contact'
import Footer from './components/Footer'
import useScrollReveal from './hooks/useScrollReveal'

export default function App() {
  useScrollReveal();

  return (
    <div className="bg-bg">
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Gallery />
        <BookSection />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
