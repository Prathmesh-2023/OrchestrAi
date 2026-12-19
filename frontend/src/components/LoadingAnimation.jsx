
import { AnimatePresence, motion } from "motion/react";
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

    useEffect(() => {
        const interval = setInterval(() => {
            setLabelIndex(prev => (prev + 1) % Thinking_Labels.length);
        }, 2100);

        return () => clearInterval(interval);
    }, []);

    const label = Thinking_Labels[labelIndex];

    return (
        <div className="flex items-center gap-3 max-w-[85%] py-2">

            {/* Animated Orb */}
            <div className="relative w-9 h-9 flex items-center justify-center shrink-0">

                {/* Expanding Ripples */}
                {[0, 0.6, 1.2].map((delay, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-3 h-3 rounded-full border border-cyan-400/70"
                        animate={{
                            scale: [0.5, 2.5, 3.2],
                            opacity: [0.6, 0.2, 0]
                        }}
                        transition={{
                            duration: 2.4,
                            repeat: Infinity,
                            delay,
                            ease: "easeOut"
                        }}
                    />
                ))}

                {/* Core */}
                <motion.span
                    className="relative w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cyan-300 via-indigo-300 to-violet-400"
                    style={{
                        boxShadow: "0 0 14px rgba(125,211,252,0.65)"
                    }}
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.8, 1, 0.8]
                    }}
                    transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                />

            </div>

            {/* Animated Labels */}
            <div className="flex items-center overflow-hidden min-h-[24px]">

                <AnimatePresence mode="wait">

                    <motion.div
                        key={label}
                        className="flex items-center"
                        initial={{ opacity: 0, y: 7, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -7, filter: "blur(4px)" }}
                        transition={{
                            duration: 0.35,
                            ease: "easeInOut"
                        }}
                    >

                        {label.split("").map((ch, i) => (
                            <motion.span
                                key={i}
                                className="text-[13px] font-medium tracking-wide text-slate-400 whitespace-pre"
                                animate={{
                                    opacity: [0.45, 1, 0.45]
                                }}
                                transition={{
                                    duration: 1.5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                    delay: i * 0.045
                                }}
                            >
                                {ch === " " ? "\u00A0" : ch}
                            </motion.span>
                        ))}

                    </motion.div>

                </AnimatePresence>

            </div>

        </div>
    );
}

export default LoadingAnimation;
