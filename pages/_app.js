import '../styles.css'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function MyApp({ Component, pageProps }) {
  return (
    <div className="site">
      <Header />
      <main className="container">
        <div className="card">
          <Component {...pageProps} />
        </div>
      </main>
      <Footer />
    </div>
  )
}
