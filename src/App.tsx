import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import type { Country } from './types';
import { CountryCard } from './components/CountryCard';
import { QuizModal } from './components/QuizModal';
import { QuizView } from './components/QuizView';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Search } from 'lucide-react';

function App() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [filteredCountries, setFilteredCountries] = useState<Country[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leftSwipeCount, setLeftSwipeCount] = useState(0);
  const [showQuizPrompt, setShowQuizPrompt] = useState(false);
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [recentCountries, setRecentCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await axios.get('https://restcountries.com/v3.1/all?fields=name,capital,continents,flags,cca2,population');
        const sortedByPopularity = response.data.sort((a: Country, b: Country) =>
          b.population - a.population
        );
        setCountries(sortedByPopularity);
        setFilteredCountries(sortedByPopularity);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching countries:', error);
        setLoading(false);
      }
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    const filtered = countries.filter(c =>
      c.name.common.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.continents[0].toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCountries(filtered);
  }, [searchTerm, countries]);

  const openSwipeModal = (index: number) => {
    setCurrentIndex(index);
    setIsModalOpen(true);
    setRecentCountries([]);
    setLeftSwipeCount(0);
  };

  const closeSwipeModal = () => {
    setIsModalOpen(false);
    setIsQuizActive(false);
  };

  const handleSwipe = useCallback((direction: 'left' | 'right') => {
    const currentCountry = filteredCountries[currentIndex];

    if (direction === 'left') {
      // Move to next
      setCurrentIndex((prev) => (prev + 1) % filteredCountries.length);

      // Add to recent if not already there (prevent double counting)
      setRecentCountries(prev => {
        const next = [...prev, currentCountry];
        if (next.length > 5) return next.slice(-5);
        return next;
      });

      const newCount = leftSwipeCount + 1;
      setLeftSwipeCount(newCount);

      if (newCount > 0 && newCount % 5 === 0) {
        setShowQuizPrompt(true);
      }
    } else {
      // Move to previous
      setCurrentIndex((prev) => (prev - 1 + filteredCountries.length) % filteredCountries.length);
    }
  }, [filteredCountries, currentIndex, leftSwipeCount]);

  const startQuiz = () => {
    setShowQuizPrompt(false);
    setIsQuizActive(true);
  };

  const handleQuizComplete = (score: number) => {
    console.log('Quiz completed with score:', score);
    setIsQuizActive(false);
    setLeftSwipeCount(0);
    setRecentCountries([]);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          style={{ width: 40, height: 40, border: '4px solid rgba(255,255,255,0.1)', borderTopColor: '#6366f1', borderRadius: '50%' }}
        />
      </div>
    );
  }

  const progress = (leftSwipeCount % 5) * 20;

  return (
    <div className="app-container">
      {/* Header Section */}
      <header>


        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            fontSize: '3.5rem',
            margin: '0 0 10px 0',
            fontWeight: 800,
            background: 'linear-gradient(to right, #fff, var(--primary))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em'
          }}
        >
          World Explorer
        </motion.h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', fontSize: '1.2rem' }}>
          Explore 250+ countries through an interactive card stack.
        </p>

        {/* Search Bar */}
        <div style={{
          position: 'relative',
          maxWidth: '500px',
          margin: '0 auto',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '100px',
          border: '1px solid var(--glass-border)',
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center'
        }}>
          <Search size={20} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search countries or continents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              padding: '16px',
              color: '#fff',
              fontSize: '1rem',
              width: '100%',
              outline: 'none'
            }}
          />
        </div>
      </header>

      {/* Main Grid */}
      <main className="country-grid">
        <AnimatePresence>
          {filteredCountries.map((country, index) => (
            <motion.div
              key={country.name.common}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              onClick={() => openSwipeModal(index)}
              className="country-tile"
            >
              <img
                src={country.flags.png}
                className="tile-flag"
                alt={country.flags.alt || country.name.common}
              />
              <h3 className="tile-name">{country.name.common} [{country.cca2}]</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                {country.continents[0]}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      {/* Swipe Modal & Quiz */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            className="swipe-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {isQuizActive ? (
              <QuizView
                recentCountries={recentCountries}
                allCountries={countries}
                onComplete={handleQuizComplete}
                onClose={() => setIsQuizActive(false)}
              />
            ) : (
              <>
                <div className="progress-bar" style={{ width: `${progress}%`, zIndex: 100 }} />

                <button className="modal-close-btn" onClick={closeSwipeModal}>
                  <X size={24} />
                </button>

                <div className="card-container">
                  <AnimatePresence mode="popLayout">
                    {filteredCountries.length > 0 && (
                      <>
                        {/* Back card (next one) */}
                        <CountryCard
                          key={filteredCountries[(currentIndex + 1) % filteredCountries.length].name.common + 'back'}
                          country={filteredCountries[(currentIndex + 1) % filteredCountries.length]}
                          onSwipe={() => { }}
                          isTop={false}
                        />
                        {/* Top card */}
                        <CountryCard
                          key={filteredCountries[currentIndex].name.common}
                          country={filteredCountries[currentIndex]}
                          onSwipe={handleSwipe}
                          isTop={true}
                        />
                      </>
                    )}
                  </AnimatePresence>
                </div>

                {/* Navigation Buttons for Modal */}
                <div style={{
                  position: 'fixed',
                  bottom: 40,
                  display: 'flex',
                  gap: 20,
                  zIndex: 10
                }}>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleSwipe('right')}
                    className="secondary-button"
                    style={{ width: 'auto', background: 'rgba(255,255,255,0.1)', padding: '12px 24px' }}
                  >
                    Previous
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleSwipe('left')}
                    className="quiz-button"
                    style={{ width: 'auto', marginTop: 0, padding: '12px 36px' }}
                  >
                    Next
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <QuizModal
        isOpen={showQuizPrompt}
        onClose={() => setShowQuizPrompt(false)}
        onConfirm={startQuiz}
      />
    </div>
  );
}

export default App;
