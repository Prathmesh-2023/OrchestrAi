import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, useEffect } from "react";

const Thinking_Labels = [
    "Thinking",
    "Analyzing",
    "Exploring ideas",
    "Reasoning",
    "Connecting concepts",
    "Formulating response",
    "Generating"
];

function LoadingAnimation() {
    const [labelIndex, setLabelIndex] = useState(0);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        const interval = setInterval(() => {
            setLabelIndex(prev => (prev + 1) % Thinking_Labels.length);
        }, 2100);

        return () => clearInterval(interval);
    }, []);

    const label = Thinking_Labels[labelIndex];

    return (
        <div className="flex items-center gap-3 py-2" role="status" aria-label="Generating a response">

            {/* Orb with expanding ripples */}
            <div className="relative w-9 h-9 flex items-center justify-center shrink-0" aria-hidden="true">
                {!reduceMotion && [0, 0.6, 1.2].map((delay) => (
                    <motion.span
                        key={delay}
                        className="absolute w-3 h-3 rounded-full border border-white/40"
                        animate={{ scale: [0.5, 2.3, 2.9], opacity: [0.55, 0.18, 0] }}
                        transition={{ duration: 2.4, repeat: Infinity, delay, ease: "easeOut" }}
                    />
                ))}
                <motion.span
                    className="relative w-2 h-2 rounded-full"
                    style={{ background: "var(--text)", boxShadow: "0 0 12px rgba(237,237,238,.45)" }}
                    animate={reduceMotion ? undefined : { scale: [1, 1.3, 1], opacity: [0.75, 1, 0.75] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                />
            </div>

            {/* Rotating labels with a per-letter shimmer */}
            <div className="flex items-center overflow-hidden min-h-[24px]" aria-hidden="true">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={label}
                        className="flex items-center"
                        initial={reduceMotion ? false : { opacity: 0, y: 7, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -7, filter: "blur(4px)" }}
                        transition={{ duration: 0.35, ease: "easeInOut" }}
                    >
                        {label.split("").map((ch, i) => (
                            <motion.span
                                key={i}
                                className="text-[13px] font-medium whitespace-pre"
                                style={{ color: "var(--secondary)" }}
                                animate={reduceMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
                                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.045 }}
                            >
                                {ch}
                            </motion.span>
                        ))}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

export default LoadingAnimation;