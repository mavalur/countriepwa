import { useState, useEffect } from 'react';
import type { Country } from '../types';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuizViewProps {
    recentCountries: Country[];
    allCountries: Country[];
    onComplete: (score: number) => void;
    onClose: () => void;
}

interface Question {
    type: 'name' | 'continent' | 'code';
    country: Country;
    options: string[];
    correctAnswer: string;
}

export const QuizView = ({ recentCountries, allCountries, onComplete, onClose }: QuizViewProps) => {
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [score, setScore] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [finished, setFinished] = useState(false);

    useEffect(() => {
        // Generate questions based on recent 5 countries
        const generatedQuestions: Question[] = recentCountries.map(country => {
            const types: ('name' | 'continent' | 'code')[] = ['name', 'continent', 'code'];
            const type = types[Math.floor(Math.random() * types.length)];

            let correctAnswer = '';

            if (type === 'name') {
                correctAnswer = country.name.common;
            } else if (type === 'continent') {
                correctAnswer = country.continents[0];
            } else {
                correctAnswer = country.cca2;
            }

            // Generate 3 wrong options
            const wrongOptions = new Set<string>();
            while (wrongOptions.size < 3) {
                const randomCountry = allCountries[Math.floor(Math.random() * allCountries.length)];
                let wrongVal = '';
                if (type === 'name') wrongVal = randomCountry.name.common;
                else if (type === 'continent') wrongVal = randomCountry.continents[0];
                else wrongVal = randomCountry.cca2;

                if (wrongVal !== correctAnswer) {
                    wrongOptions.add(wrongVal);
                }
            }

            const options = [correctAnswer, ...Array.from(wrongOptions)].sort(() => Math.random() - 0.5);

            return { type, country, options, correctAnswer };
        });

        setQuestions(generatedQuestions);
    }, [recentCountries, allCountries]);

    const handleOptionSelect = (option: string) => {
        if (isAnswered) return;
        setSelectedOption(option);
        setIsAnswered(true);

        if (option === questions[currentQuestionIdx].correctAnswer) {
            setScore(s => s + 1);
        }

        setTimeout(() => {
            if (currentQuestionIdx < questions.length - 1) {
                setCurrentQuestionIdx(idx => idx + 1);
                setSelectedOption(null);
                setIsAnswered(false);
            } else {
                setFinished(true);
                if (score + (option === questions[currentQuestionIdx].correctAnswer ? 1 : 0) >= 4) {
                    confetti({
                        particleCount: 150,
                        spread: 70,
                        origin: { y: 0.6 }
                    });
                }
            }
        }, 1500);
    };

    if (questions.length === 0) return null;

    if (finished) {
        return (
            <div className="quiz-modal fade-in">
                <Trophy size={64} color="#fbbf24" style={{ marginBottom: 20 }} />
                <h2 className="quiz-title">Quiz Complete!</h2>
                <p style={{ fontSize: '1.5rem', marginBottom: 20 }}>Your Score: {score} / {questions.length}</p>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
                    {score === questions.length ? "Perfect Score! You're a geography master! 🌍" :
                        score >= 3 ? "Great job! You're learning fast! 🚀" :
                            "Keep exploring to get even better! 📚"}
                </p>
                <button className="quiz-button" onClick={() => onComplete(score)}>
                    Explore More
                </button>
            </div>
        );
    }

    const currentQ = questions[currentQuestionIdx];

    return (
        <motion.div
            className="quiz-modal"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            key={currentQuestionIdx}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Question {currentQuestionIdx + 1} of {questions.length}
                </span>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>Close</button>
            </div>

            <div className="flag-container" style={{ height: 140, marginBottom: 24 }}>
                <img src={currentQ.country.flags.svg} alt="Flag" className="flag-image" />
            </div>

            <h3 style={{ fontSize: '1.3rem', marginBottom: 24, fontWeight: 600 }}>
                {currentQ.type === 'name' ? 'Which country is this?' :
                    currentQ.type === 'continent' ? `Which continent is ${currentQ.country.name.common} in?` :
                        `What is the country code for ${currentQ.country.name.common}?`}
            </h3>

            <div className="quiz-options-container">
                {currentQ.options.map((option, idx) => {
                    let className = 'quiz-option';
                    if (isAnswered) {
                        if (option === currentQ.correctAnswer) className += ' correct';
                        else if (option === selectedOption) className += ' incorrect';
                    }

                    return (
                        <motion.button
                            key={idx}
                            whileTap={{ scale: 0.98 }}
                            className={className}
                            onClick={() => handleOptionSelect(option)}
                            disabled={isAnswered}
                        >
                            {option}
                            {isAnswered && option === currentQ.correctAnswer && <CheckCircle2 size={16} style={{ marginLeft: 8, display: 'inline' }} />}
                            {isAnswered && option === selectedOption && option !== currentQ.correctAnswer && <XCircle size={16} style={{ marginLeft: 8, display: 'inline' }} />}
                        </motion.button>
                    );
                })}
            </div>
        </motion.div>
    );
};
