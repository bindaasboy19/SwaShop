import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Sparkles,
  Store,
  ShieldCheck,
  Repeat,
  ArrowRight,
  TrendingUp,
  Package,
  Layers,
  CheckCircle,
  Navigation,
  Mic,
  MicOff
} from 'lucide-react';
import axiosClient from '../../api/axiosClient.js';
import { useLocation } from '../../context/LocationContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import ProductCard from '../../components/marketplace/ProductCard.jsx';
import SellerCard from '../../components/marketplace/SellerCard.jsx';
import headerBannerImg from '../../assets/website-header.png';
import LocationModal from '../../components/modals/LocationModal.jsx';

const HomePage = () => {
  const { coords, locationLabel, hasLocation } = useLocation();
  const { language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [categories, setCategories] = useState([]);
  const [nearbyProducts, setNearbyProducts] = useState([]);
  const [featuredSellers, setFeaturedSellers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const navigate = useNavigate();

  const toggleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type.');
      return;
    }

    if (isListeningVoice) {
      setIsListeningVoice(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListeningVoice(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        setSearchQuery(transcript);
        navigate(`/explore?search=${encodeURIComponent(transcript.trim())}`);
      }
      setIsListeningVoice(false);
    };

    recognition.onerror = () => {
      setIsListeningVoice(false);
    };

    recognition.onend = () => {
      setIsListeningVoice(false);
    };

    try {
      recognition.start();
    } catch (err) {
      console.warn('Voice recognition error:', err);
      setIsListeningVoice(false);
    }
  };

  useEffect(() => {
    const fetchHomeData = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch Categories
        const catRes = await axiosClient.get('/categories');
        if (catRes.success) setCategories(catRes.categories);

        // 2. Fetch Nearby Products using coordinates
        const nearbyRes = await axiosClient.get(
          `/search/nearby?lat=${coords.lat}&lng=${coords.lng}&radiusKm=50`
        );
        if (nearbyRes.success) {
          setNearbyProducts(nearbyRes.products.slice(0, 8));
        }

        // 3. Fetch Featured Approved Sellers
        const sellersRes = await axiosClient.get(
          `/sellers?lat=${coords.lat}&lng=${coords.lng}&sort=distance`
        );
        if (sellersRes.success) {
          setFeaturedSellers(sellersRes.sellers.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to load homepage marketplace data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHomeData();
  }, [coords.lat, coords.lng]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Official SwaShop Brand Header Treatment */}
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-50/60 via-slate-50 to-white pt-6 pb-12 sm:pb-16 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Branded Official Website-Header Asset Integration */}
          {/* <div className="mb-8 rounded-3xl overflow-hidden shadow-lg border border-amber-100 bg-white">
            <img
              src={headerBannerImg}
              alt="SwaShop — Smart Market Linkage Platform"
              className="w-full h-auto object-cover max-h-[340px]"
            />
          </div> */}

          {/* Hero Content & Discovery Bar */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              <span>{language === 'hi' ? 'स्मार्ट बाज़ार खोज एवं स्थानीय दुकान डिजिटलीकरण' : 'FIND LOCAL. SHOP SMART.'}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {language === 'hi' 
                ? 'प्रामाणिक स्थानीय शिल्प, उत्पाद एवं क्षेत्रीय कारीगर खोजें'
                : 'Discover Authentic Local Crafts, Goods & Regional Makers'}
            </h1>

            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              {language === 'hi'
                ? 'अपने पास के प्रमाणित कारीगरों, हथकरघा बुनकरों, मिट्टी के कुम्हारों और जैविक उत्पादकों से सीधे जुड़ें।'
                : 'Connect directly with nearby verified artisans, handloom weavers, terracotta potters, and organic micro-entrepreneurs.'}
            </p>

            {/* Main Search & Location Bar */}
            <div className="pt-3 max-w-2xl mx-auto space-y-3">
              <form
                onSubmit={handleSearchSubmit}
                className="bg-white p-2 rounded-2xl sm:rounded-full shadow-lg border border-slate-200 flex flex-col sm:flex-row items-center gap-2"
              >
                {/* Search input with Voice Search */}
                <div className="relative flex-1 w-full pl-3 pr-2 flex items-center">
                  <Search className="w-5 h-5 text-slate-400 shrink-0 mr-2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={language === 'hi' ? 'उत्पाद खोजें या बोलें (जैसे बनारसी साड़ी, शहद, मिट्टी का मटका)...' : 'Search products (e.g. bamboo basket, terracotta pot, banarasi silk)...'}
                    className="w-full py-2.5 text-sm bg-transparent outline-none text-slate-800 placeholder:text-slate-400 font-medium"
                  />
                  <button
                    type="button"
                    onClick={toggleVoiceSearch}
                    className={`p-1.5 rounded-full transition shrink-0 ${
                      isListeningVoice
                        ? 'text-rose-600 bg-rose-100 animate-pulse'
                        : 'text-slate-400 hover:text-brand-600 hover:bg-slate-100'
                    }`}
                    title={isListeningVoice ? 'Listening... speak now' : 'Voice Search (बोलकर खोजें)'}
                  >
                    {isListeningVoice ? <Mic className="w-4 h-4 text-rose-600" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>

                {/* Location Chip */}
                <button
                  type="button"
                  onClick={() => setIsLocationModalOpen(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                  <span className="max-w-[140px] truncate">{locationLabel}</span>
                </button>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-md transition shrink-0"
                >
                  {language === 'hi' ? 'खोजें' : 'Find Product'}
                </button>
              </form>

              {/* Quick Search Chips */}
              <div className="flex items-center justify-center gap-2 flex-wrap text-xs text-slate-500 pt-1">
                <span className="font-semibold text-slate-400">{language === 'hi' ? 'सुझाव:' : 'Popular:'}</span>
                {[
                  { label: 'Bamboo Basket', query: 'bamboo basket' },
                  { label: 'Banarasi Saree', query: 'banarasi saree' },
                  { label: 'Terracotta Matka', query: 'terracotta' },
                  { label: 'Raw Honey', query: 'honey' },
                  { label: 'Blue Pottery', query: 'blue pottery' },
                  { label: 'Dhokra Choker', query: 'dhokra' }
                ].map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => navigate(`/explore?search=${encodeURIComponent(chip.query)}`)}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-brand-50 hover:text-brand-700 text-slate-600 border border-slate-200 shadow-2xs transition font-medium"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Explore Craft & Product Categories</h2>
            <p className="text-xs sm:text-sm text-slate-500">Handcrafted goods directly managed by platform categories</p>
          </div>
          <Link
            to="/explore"
            className="text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/explore?category=${cat.slug}`}
              className="group p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-brand-300 hover:shadow-md transition text-center flex flex-col items-center justify-center gap-2"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-50 group-hover:bg-brand-500 text-brand-700 group-hover:text-white flex items-center justify-center transition shadow-2xs">
                <Package className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-xs sm:text-sm group-hover:text-brand-600 transition leading-snug">
                {cat.name}
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">
                {cat.productCount !== undefined ? `${cat.productCount} items` : 'Browse'}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Map Radar Hero Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 p-6 sm:p-8 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Live Geolocation Radar
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Locate Nearby Physical Shops & Artisan Workshops on Map
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Find verified regional makers within walking and driving distance from <strong>{locationLabel}</strong>. Get turn-by-turn GPS, visit the physical counter, and touch before you buy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/explore?view=map"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold text-xs sm:text-sm shadow-lg transition flex items-center gap-2"
            >
              <Navigation className="w-4 h-4 text-white" />
              <span>Open Interactive Live Map</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Nearby Products / Featured Marketplace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Nearby & Local Highlights</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-600" />
                Near {locationLabel}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Authentic products with real distance calculation from your selected location
            </p>
          </div>
          <Link
            to="/explore?nearby=true"
            className="text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            <span>See Nearest</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : nearbyProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {nearbyProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 text-base">No nearby products within 50 km</h3>
            <p className="text-xs text-slate-500 mt-1">Try selecting New Delhi / NCR or adjusting your location filter.</p>
          </div>
        )}
      </section>

      {/* Featured Verified Artisans & Local Shops */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Featured Local Shops & Artisans</h2>
            <p className="text-xs sm:text-sm text-slate-500">Verified makers and micro-entrepreneurs on SwaShop</p>
          </div>
          <Link
            to="/explore?view=sellers"
            className="text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            <span>All Sellers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredSellers.map((seller) => (
            <SellerCard key={seller._id} seller={seller} />
          ))}
        </div>
      </section>

      {/* How SwaShop Works (Customer, Maker & Reseller System) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl relative overflow-hidden shadow-xl">
          <div className="max-w-2xl space-y-3 mb-10">
            <span className="text-xs font-bold tracking-wider uppercase text-amber-400">
              The SwaShop Ecosystem
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Empowering Artisans, Connecting Resellers, Serving Customers
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              SwaShop connects local artisans and neighborhood shops directly with nearby customers to discover products, check real stock, and visit the physical store in person.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-slate-300">
            {/* 1. Customer Discovery */}
            <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="text-white font-bold text-base">Hyperlocal Discovery</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Customers find unique local crafts, view precise distance in kilometers, check shop hours, and send direct product enquiries.
              </p>
            </div>

            {/* 2. Maker Digitize */}
            <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="text-white font-bold text-base">Artisan Digitization</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Rural artisans and MSMEs easily create digital business profiles, upload pictures of their craft, and publish their catalogue.
              </p>
            </div>

            {/* 3. Buy & Resell Linkage */}
            <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="text-white font-bold text-base">Buy & Resell Linkage</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Sellers can discover products from other artisans, set a resell price and quantity, and expand their catalogue with authentic source attribution.
              </p>
            </div>
          </div>

          {/* Seller CTA Banner inside */}
          <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-bold text-white text-base">Ready to sell or resell on SwaShop?</p>
              <p className="text-xs text-slate-400">Join verified local merchants and expand your reach today.</p>
            </div>
            <Link
              to="/register?role=SELLER"
              className="px-6 py-3 rounded-full bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md transition shrink-0"
            >
              Register as Seller
            </Link>
          </div>
        </div>
      </section>

      {/* Slide 5: Impact and Benefits Across Multiple Dimensions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/90 shadow-sm space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="text-xs font-black uppercase tracking-wider text-brand-600 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
              Startup Vision & Multi-Dimensional Impact
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Empowering Local Businesses. Enriching Communities. Strengthening Economy.
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
              SwaShop bridges the gap between traditional regional creators and digital buyers across 5 transformative dimensions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* 1. Social Impact */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-amber-300 transition space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded">
                Social Impact
              </span>
              <h3 className="font-bold text-slate-900 text-sm">Preserve Heritage Crafts</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Empowers local sellers, preserves generational Indian arts, and strengthens rural community livelihoods.
              </p>
            </div>

            {/* 2. Economic Impact */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 transition space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded">
                Economic Impact
              </span>
              <h3 className="font-bold text-slate-900 text-sm">Boost Sales & Footfall</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Increases visibility, drives direct physical counter footfall, and opens access to high-value B2B bulk buyers.
              </p>
            </div>

            {/* 3. Environmental Impact */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-blue-300 transition space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded">
                Environmental Impact
              </span>
              <h3 className="font-bold text-slate-900 text-sm">Cut Transport Emissions</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Promotes hyperlocal sourcing, drastically reduces cross-country shipping freight, and supports sustainable makers.
              </p>
            </div>

            {/* 4. Digital Impact */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-purple-300 transition space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded">
                Digital Impact
              </span>
              <h3 className="font-bold text-slate-900 text-sm">Voice-First Inclusivity</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bridges the digital literacy divide with multilingual voice input, AI image cleaning, and automated cataloging.
              </p>
            </div>

            {/* 5. Market Impact */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-rose-300 transition space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 bg-rose-100/80 px-2 py-0.5 rounded">
                Market Impact
              </span>
              <h3 className="font-bold text-slate-900 text-sm">Maker-to-Market Link</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Eliminates predatory middleman layers and links local shops and artisans to wider regional and B2B buyers.
              </p>
            </div>
          </div>

          {/* National Banner */}
          <div className="py-4 px-6 rounded-2xl bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-brand-500 animate-pulse" />
              <span className="text-xs sm:text-sm font-black tracking-widest uppercase text-amber-300">
                STRONGER LOCAL BUSINESSES | STRONGER INDIA
              </span>
            </div>
            <span className="text-xs text-slate-300 font-medium">
              SwaShop Platform • Founder: Sanjeev Chaurasia
            </span>
          </div>
        </div>
      </section>

      {/* Location Modal */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />
    </div>
  );
};

export default HomePage;
