import { motion, type PanInfo } from 'framer-motion';
import type { Country } from '../types';
import { MapPin, Globe2 } from 'lucide-react';

interface CountryCardProps {
    country: Country;
    onSwipe: (direction: 'left' | 'right') => void;
    isTop: boolean;
}

export const CountryCard = ({ country, onSwipe, isTop }: CountryCardProps) => {
    const handleDragEnd = (_: any, info: PanInfo) => {
        if (info.offset.x > 100) {
            onSwipe('right');
        } else if (info.offset.x < -100) {
            onSwipe('left');
        }
    };

    return (
        <motion.div
            className="country-card"
            drag={isTop ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            whileDrag={{ scale: 1.05, rotate: 0 }}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{
                scale: isTop ? 1 : 0.95,
                opacity: 1,
                y: isTop ? 0 : 10,
                zIndex: isTop ? 10 : 0
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            style={{ x: 0 }}
        >
            <div className="flag-container">
                <img
                    src={country.flags.svg || country.flags.png}
                    alt={country.flags.alt || country.name.common}
                    className="flag-image"
                />
            </div>

            <div className="info-container">
                <h2 className="country-name">{country.name.common} [{country.cca2}]</h2>

                <div className="detail-row">
                    <div className="detail-label">
                        <MapPin size={12} style={{ marginRight: 4 }} />
                        Capital
                    </div>
                    <div className="detail-value">{country.capital?.[0] || 'N/A'}</div>
                </div>

                <div className="detail-row">
                    <div className="detail-label">
                        <Globe2 size={12} style={{ marginRight: 4 }} />
                        Continent
                    </div>
                    <div className="detail-value">{country.continents?.[0] || 'N/A'}</div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'auto' }}>
                <div style={{
                    fontSize: '0.7rem',
                    color: 'rgba(255,255,255,0.3)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.2em'
                }}>
                    {isTop ? 'Swipe to explore' : ''}
                </div>
            </div>
        </motion.div>
    );
};
