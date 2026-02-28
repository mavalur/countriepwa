import { motion, AnimatePresence } from 'framer-motion';
import { Trophy } from 'lucide-react';

interface QuizModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export const QuizModal = ({ isOpen, onClose, onConfirm }: QuizModalProps) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="quiz-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <motion.div
                        className="quiz-modal"
                        initial={{ scale: 0.8, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.8, y: 20 }}
                    >
                        <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'center' }}>
                            <div style={{
                                background: 'rgba(99, 102, 241, 0.2)',
                                padding: 16,
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Trophy size={48} color="#6366f1" />
                            </div>
                        </div>

                        <h2 className="quiz-title">Quiz Time!</h2>
                        <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: 32 }}>
                            You've explored 5 new countries. Ready to test your knowledge?
                        </p>

                        <button className="quiz-button" onClick={onConfirm}>
                            Take the Quiz
                        </button>
                        <button className="secondary-button" onClick={onClose}>
                            Maybe later
                        </button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
