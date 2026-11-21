import Hero from '../components/home/hero/Hero'
import LoadingScreen from '../components/home/hero/LoadingScreen'
import SprayStory from '../components/home/story/SprayStory'
import BrandIntro from '../components/home/store/BrandIntro'
import ProductSection from '../components/home/store/ProductSection'
import PromoBanner from '../components/home/store/PromoBanner'
import Newsletter from '../components/home/store/Newsletter'
import { products } from '../data/products'

function Home() {
  // Worked out every time the page is shown, so new products appear.
  const featuredProducts = products.filter((product) => product.featured)
  const newArrivals = products.filter((product) => product.isNew)
  const popularProducts = products.filter((product) => product.popular)

  return (
    <>
      <LoadingScreen />

      {/* Zone 1: black */}
      <Hero />

      {/* Bridge: black into chocolate */}
      <div
        aria-hidden="true"
        className="h-32 bg-linear-to-b from-noir to-chocolate"
      />

      {/* Zone 2: chocolate */}
      <SprayStory />

      {/* Bridge: chocolate into cream */}
      <div
        aria-hidden="true"
        className="h-40 bg-linear-to-b from-chocolate to-cream"
      />

      {/* Zero-height marker: the navbar watches this to know when the store begins */}
      <div id="store-start" aria-hidden="true" />

      {/* Zone 3: cream, the store */}
      <BrandIntro />

      {featuredProducts.length > 0 && (
        <ProductSection
          eyebrow="Featured collection"
          title="Signature fragrances"
          products={featuredProducts}
          background="ivory"
          cta={{ label: 'View all fragrances', to: '/shop' }}
        />
      )}

      <PromoBanner />

      {newArrivals.length > 0 && (
        <ProductSection
          eyebrow="New arrivals"
          title="Just arrived"
          products={newArrivals}
          background="cream"
        />
      )}

      {popularProducts.length > 0 && (
        <ProductSection
          eyebrow="Most loved"
          title="Popular right now"
          products={popularProducts}
          background="ivory"
          cta={{ label: 'Shop all', to: '/shop' }}
        />
      )}

      <Newsletter />
    </>
  )
}

export default Home