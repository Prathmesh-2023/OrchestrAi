import { motion, useReducedMotion } from "motion/react";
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

const getInitialCountdownTarget = (now = new Date()) => {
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
    return (
        <div className="relative mx-auto mb-9 flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52" aria-hidden="true">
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
            <motion.div
                className="relative flex h-24 w-24 items-center justify-center rounded-[30px] border border-white/15 bg-[#171b27] shadow-[0_0_70px_rgba(112,126,255,0.18)] sm:h-28 sm:w-28"
                animate={reducedMotion ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            >
                <div className="absolute -top-3 h-5 w-10 rounded-t-full border border-b-0 border-sky-200/25" />
                <div className="flex gap-3 text-sky-100/85">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                </div>
                <div className="absolute bottom-7 h-px w-7 bg-sky-200/35" />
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

function CountdownUnit({ label, value }) {
    return (
        <div className="flex min-w-[68px] flex-col items-center gap-2 sm:min-w-[84px]">
            <div className="flex h-16 w-full items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.035] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:h-[72px]">
                <span className="font-mono text-2xl font-medium tracking-[-0.06em] text-slate-100 sm:text-3xl">
                    {pad(value)}
                </span>
            </div>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-600">{label}</span>
        </div>
    );
}

function ScheduledDowntime({ status, onRetry }) {
    const reducedMotion = useReducedMotion();
    const [now, setNow] = useState(() => new Date());
    const [countdownTarget] = useState(() => getInitialCountdownTarget());
    const [isRetrying, setIsRetrying] = useState(false);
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
        <main className="downtime-shell relative isolate flex min-h-screen w-full flex-col overflow-hidden bg-[#0d0f14] px-5 text-white sm:px-8">
            <div className="downtime-grid absolute inset-0 -z-10" aria-hidden="true" />
            <div className="downtime-glow downtime-glow-one absolute -z-10" aria-hidden="true" />
            <div className="downtime-glow downtime-glow-two absolute -z-10" aria-hidden="true" />
            <div className="downtime-particle downtime-particle-one absolute -z-10" aria-hidden="true" />
            <div className="downtime-particle downtime-particle-two absolute -z-10" aria-hidden="true" />

            <header className="mx-auto flex w-full max-w-6xl items-center justify-between py-6 sm:py-8">
                <div className="flex items-center gap-2.5">
                    <img src="/orchestrai-icon.svg" alt="" className="h-8 w-8 rounded-[10px]" />
                    <span className="text-sm font-semibold tracking-[-0.02em] text-slate-200">OrchestrAI</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.17em] text-slate-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-300/80 shadow-[0_0_12px_rgba(252,211,77,0.65)]" />
                    System pause
                </div>
            </header>

            <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center pb-12 pt-5 text-center sm:pb-16">
                <RechargeVisual reducedMotion={reducedMotion} />

                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200/15 bg-amber-100/[0.04] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-amber-100/65" role="status" aria-live="polite">
                    {isWarming ? <LoaderCircle size={12} className="animate-spin" /> : <Clock3 size={12} />}
                    {isWarming ? "Warming up our servers..." : "Scheduled downtime"}
                </div>

                <h1 className="max-w-2xl text-4xl font-semibold leading-[1.06] tracking-[-0.055em] text-slate-100 sm:text-6xl">
                    Even AI needs a little rest.
                </h1>
                <p className="mt-5 max-w-md text-sm leading-7 text-slate-500 sm:text-base">
                    Our systems are recharging. We'll be back with you at 9:00 AM IST.
                </p>

                <div className="mt-9 w-full max-w-[360px] sm:mt-10">
                    <div className="mb-3 flex items-center justify-between px-1 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-600">
                        <span>Back online in</span>
                        <span>IST · 09:00</span>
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
                    className="mt-8 inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 text-xs font-medium text-slate-400 transition-colors hover:border-white/[0.16] hover:bg-white/[0.07] hover:text-slate-200 disabled:cursor-wait disabled:opacity-60"
                >
                    <RefreshCw size={13} className={isRetrying ? "animate-spin" : ""} />
                    {isRetrying ? "Checking connection" : "Check again"}
                </button>
            </section>

            <footer className="mx-auto flex w-full max-w-6xl items-center justify-center border-t border-white/[0.05] py-5 text-[11px] text-slate-700">
                <span>OrchestrAI</span>
                <span className="mx-2 text-slate-800">·</span>
                <span>Thoughtfully recharging</span>
            </footer>
        </main>
    );
}

export default ScheduledDowntime;

