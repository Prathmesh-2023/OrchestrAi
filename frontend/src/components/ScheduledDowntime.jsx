import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Clock3, LoaderCircle, Moon, RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const IST_TIME_ZONE = "Asia/Kolkata";

const getIstParts = (date = new Date()) => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: IST_TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    }).formatToParts(date);

    return Object.fromEntries(
        parts
            .filter(({ type }) => type !== "literal")
            .map(({ type, value }) => [type, Number(value)])
    );
};

const getNextNineAmIst = (now = new Date()) => {
    const ist = getIstParts(now);
    const target = new Date(Date.UTC(ist.year, ist.month - 1, ist.day, 9, 0, 0));

    if (ist.hour >= 9) {
        target.setUTCDate(target.getUTCDate() + 1);
    }

    return target;
};

const getCountdown = (now, target) => {
    const remaining = Math.max(target.getTime() - now.getTime(), 0);
    const totalSeconds = Math.floor(remaining / 1000);

    return {
        hours: Math.floor(totalSeconds / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60
    };
};

const pad = (value) => String(value).padStart(2, "0");

function RechargeVisual({ reducedMotion }) {
    const sleepMarks = [
        { label: "Z", className: "-right-1 top-0 text-[15px]", delay: 0, drift: -5 },
        { label: "z", className: "right-5 -top-4 text-[12px]", delay: 0.7, drift: 4 },
        { label: "z", className: "left-4 -top-2 text-[10px]", delay: 1.3, drift: -3 }
    ];

    return (
        <div className="relative mx-auto mb-6 flex h-36 w-36 items-center justify-center sm:mb-9 sm:h-52 sm:w-52" aria-hidden="true">
            <motion.div
                className="absolute inset-2 rounded-full border border-indigo-300/10"
                animate={reducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
                className="absolute inset-7 rounded-full border border-dashed border-sky-300/15"
                animate={reducedMotion ? undefined : { rotate: -360 }}
                transition={{ duration: 34, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute right-2 top-7 flex h-7 w-7 items-center justify-center rounded-full border border-amber-200/20 bg-amber-200/[0.06] text-amber-100/80">
                <Moon size={13} fill="currentColor" strokeWidth={1.5} />
            </div>
            {sleepMarks.map(({ label, className, delay, drift }) => (
                <motion.span
                    key={`${label}-${delay}`}
                    className={`absolute z-10 font-medium leading-none text-sky-100/60 ${className}`}
                    animate={reducedMotion ? undefined : { opacity: [0, 0.7, 0], y: [5, -10, -23], x: [0, drift, drift * 0.4] }}
                    transition={{ duration: 5.5, delay, repeat: Infinity, ease: "easeOut" }}
                >
                    {label}
                </motion.span>
            ))}
            <motion.div
                className="absolute h-24 w-24 rounded-full bg-indigo-300/[0.07] blur-2xl sm:h-32 sm:w-32"
                animate={reducedMotion ? undefined : { opacity: [0.45, 0.7, 0.45], scale: [0.94, 1.04, 0.94] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
                className="relative flex h-20 w-20 items-center justify-center rounded-[25px] border border-white/15 bg-[#171b27] shadow-[0_0_70px_rgba(112,126,255,0.18)] sm:h-28 sm:w-28"
                animate={reducedMotion ? undefined : { y: [0, -5, 0], rotate: [0, -1.2, 0, 1.2, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
            >
                <div className="absolute -top-3 flex flex-col items-center">
                    <span className="h-3 w-px bg-sky-200/35" />
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-200/80 shadow-[0_0_10px_rgba(186,230,253,0.8)]" />
                </div>
                <span className="absolute -left-1.5 top-1/2 h-5 w-1.5 -translate-y-1/2 rounded-l-full border border-r-0 border-sky-200/20 bg-sky-200/[0.04]" />
                <span className="absolute -right-1.5 top-1/2 h-5 w-1.5 -translate-y-1/2 rounded-r-full border border-l-0 border-sky-200/20 bg-sky-200/[0.04]" />
                <span className="absolute -bottom-1.5 -left-3 h-7 w-3.5 rotate-[-12deg] rounded-full border border-sky-200/15 bg-[#171b27] sm:-left-4" />
                <span className="absolute -bottom-1.5 -right-3 h-7 w-3.5 rotate-[12deg] rounded-full border border-sky-200/15 bg-[#171b27] sm:-right-4" />
                <motion.div
                    className="relative flex h-12 w-[60px] items-center justify-center rounded-[17px] border border-sky-100/10 bg-[#10151f] shadow-[inset_0_1px_0_rgba(186,230,253,0.08)] sm:h-[68px] sm:w-[76px]"
                    animate={reducedMotion ? undefined : { scaleY: [1, 0.985, 1] }}
                    transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                >
                    <div className="flex items-center gap-3 text-sky-100/85 sm:gap-4">
                        <svg viewBox="0 0 14 7" className="h-2 w-3.5 overflow-visible" fill="none">
                            <path d="M1.5 2.2C4.2 5.7 9.8 5.7 12.5 2.2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
                        </svg>
                        <svg viewBox="0 0 14 7" className="h-2 w-3.5 overflow-visible" fill="none">
                            <path d="M1.5 2.2C4.2 5.7 9.8 5.7 12.5 2.2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
                        </svg>
                    </div>
                    <svg viewBox="0 0 12 6" className="absolute bottom-2.5 h-1.5 w-3 text-sky-200/50 sm:bottom-4" fill="none">
                        <path d="M1.5 1.5C3.5 4.2 8.5 4.2 10.5 1.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.2" />
                    </svg>
                    <span className="absolute bottom-2.5 left-2 h-1 w-1 rounded-full bg-sky-200/30 sm:bottom-4" />
                    <span className="absolute bottom-2.5 right-2 h-1 w-1 rounded-full bg-sky-200/30 sm:bottom-4" />
                </motion.div>
                <motion.div
                    className="absolute -bottom-2 h-2 w-16 rounded-full bg-sky-200/20 blur-md"
                    animate={reducedMotion ? undefined : { opacity: [0.35, 0.75, 0.35], scaleX: [0.8, 1, 0.8] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
            </motion.div>
            <Sparkles className="absolute bottom-7 left-2 text-indigo-200/50" size={15} strokeWidth={1.4} />
            <Sparkles className="absolute left-8 top-3 text-sky-200/40" size={11} strokeWidth={1.4} />
        </div>
    );
}

function RollingDigit({ digit }) {
    return (
        <span className="relative inline-flex h-[1em] w-[0.64em] overflow-hidden align-middle" aria-hidden="true">
            <AnimatePresence initial={false}>
                <motion.span
                    key={digit}
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-100%" }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                    {digit}
                </motion.span>
            </AnimatePresence>
        </span>
    );
}

function CountdownUnit({ label, value }) {
    const digits = pad(value).split("");

    return (
        <div className="flex min-w-[68px] flex-col items-center gap-2 sm:min-w-[84px]">
            <div className="relative flex h-16 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_28px_rgba(0,0,0,0.12)] sm:h-[72px]">
                <span className="pointer-events-none absolute inset-x-3 top-0 h-px bg-white/[0.08]" />
                <span className="font-mono text-2xl font-medium tabular-nums tracking-[-0.075em] text-slate-100 sm:text-3xl" aria-hidden="true">
                    {digits.map((digit, index) => (
                        <RollingDigit key={index} digit={digit} />
                    ))}
                </span>
            </div>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-600">{label}</span>
        </div>
    );
}

function ScheduledDowntime({ status, onRetry }) {
    const reducedMotion = useReducedMotion();
    const [now, setNow] = useState(() => new Date());
    const [isRetrying, setIsRetrying] = useState(false);
    const countdownTarget = useMemo(() => getNextNineAmIst(now), [now]);
    const countdown = useMemo(() => getCountdown(now, countdownTarget), [countdownTarget, now]);
    const isWarming = status === "starting";

    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(timer);
    }, []);

    const handleRetry = async () => {
        if (isRetrying) return;

        setIsRetrying(true);
        await onRetry();
        setIsRetrying(false);
    };

    return (
        <main className="downtime-shell relative isolate flex min-h-screen w-full flex-col overflow-x-hidden overflow-y-auto bg-[#0d0f14] px-5 text-white sm:px-8">
            <div className="downtime-grid absolute inset-0 -z-10" aria-hidden="true" />
            <div className="downtime-glow downtime-glow-one absolute -z-10" aria-hidden="true" />
            <div className="downtime-glow downtime-glow-two absolute -z-10" aria-hidden="true" />
            <div className="downtime-particle downtime-particle-one absolute -z-10" aria-hidden="true" />
            <div className="downtime-particle downtime-particle-two absolute -z-10" aria-hidden="true" />

            <header className="mx-auto flex w-full max-w-6xl items-center justify-between py-5 sm:py-8">
                <div className="flex items-center gap-2.5">
                    <img src="/orchestrai-icon.svg" alt="" className="h-8 w-8 rounded-[10px]" />
                    <span className="text-sm font-semibold tracking-[-0.02em] text-slate-200">OrchestrAI</span>
                </div>
                <div className="inline-flex whitespace-nowrap items-center gap-2 rounded-full border border-amber-200/10 bg-amber-100/[0.025] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500 sm:text-[10px]">
                    <span className="downtime-status-dot h-1.5 w-1.5 rounded-full bg-amber-300/80" />
                    SCHEDULED MAINTENANCE
                </div>
            </header>

            <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center py-7 text-center sm:pb-16 sm:pt-5">
                <RechargeVisual reducedMotion={reducedMotion} />

                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200/15 bg-amber-100/[0.04] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-amber-100/65" role="status" aria-live="polite">
                    {isWarming ? <LoaderCircle size={12} className="animate-spin" /> : <Clock3 size={12} />}
                    {isWarming ? "WARMING UP OUR SERVERS..." : "SCHEDULED DOWNTIME"}
                </div>

                <h1 className="max-w-2xl text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.065em] text-slate-100 sm:text-6xl">
                    Even AI needs a little rest.
                </h1>
                <p className="mt-5 max-w-[330px] text-sm leading-7 text-slate-500 sm:max-w-[390px] sm:text-base">
                    Our systems are recharging. We'll be back with you at 9:00 AM IST.
                </p>

                <div className="mt-9 w-full max-w-[360px] sm:mt-10">
                    <div className="mb-3 flex items-center justify-between px-1 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-600">
                        <span>Back online in</span>
                        <span>IST <span aria-hidden="true">·</span> 09:00</span>
                    </div>
                    <div className="flex gap-2.5 sm:gap-3" role="timer" aria-label={`${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds until 9 AM IST`}>
                        <CountdownUnit label="hours" value={countdown.hours} />
                        <span className="pt-5 font-mono text-lg text-slate-700">:</span>
                        <CountdownUnit label="minutes" value={countdown.minutes} />
                        <span className="pt-5 font-mono text-lg text-slate-700">:</span>
                        <CountdownUnit label="seconds" value={countdown.seconds} />
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleRetry}
                    disabled={isRetrying}
                    className="group mt-8 inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-xs font-medium text-slate-400 shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-200/20 hover:bg-sky-100/[0.06] hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200/30 disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0"
                >
                    <RefreshCw size={13} className={`${isRetrying ? "animate-spin" : "transition-transform duration-200 group-hover:rotate-45"}`} />
                    {isRetrying ? "Checking connection" : "Check again"}
                </button>
            </section>

            <footer className="mx-auto flex w-full max-w-6xl items-center justify-center border-t border-white/[0.05] py-5 text-[11px] text-slate-700">
                <span>OrchestrAI</span>
                <span className="mx-2 text-slate-800" aria-hidden="true">·</span>
                <span>Thoughtfully recharging</span>
            </footer>
        </main>
    );
}

export default ScheduledDowntime;

