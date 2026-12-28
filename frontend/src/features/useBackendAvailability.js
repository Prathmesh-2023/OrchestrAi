import { useCallback, useEffect, useRef, useState } from "react";
import { checkBackendHealth } from "./checkBackendHealth.js";

const IST_TIME_ZONE = "Asia/Kolkata";
const HEALTHY_CHECK_INTERVAL = 5 * 60 * 1000;
const STARTUP_RETRY_INTERVAL = 30 * 1000;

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

    // 9:00 AM IST = 03:30 UTC
    const target = new Date(
        Date.UTC(ist.year, ist.month - 1, ist.day, 3, 30, 0)
    );

    if (ist.hour >= 9) {
        target.setUTCDate(target.getUTCDate() + 1);
    }
    return target;
};

// During the scheduled window, sleep until 9 AM. Once that window has passed,
// check regularly because ECS may need a short warm-up period.
const getRetryDelay = () => {
    const { hour } = getIstParts();

    if (hour >= 9 && hour < 21) {
        return STARTUP_RETRY_INTERVAL;
    }

    return Math.max(getNextNineAmIst().getTime() - Date.now(), 1000);
};

export const useBackendAvailability = () => {
    const [status, setStatus] = useState("starting");
    const requestInFlight = useRef(false);

    const check = useCallback(async () => {
        if (requestInFlight.current) return;

        requestInFlight.current = true;
        const nextStatus = await checkBackendHealth();
        requestInFlight.current = false;
        setStatus(nextStatus);
    }, []);

    useEffect(() => {
        check();
    }, [check]);

    useEffect(() => {
        const delay = status === "healthy"
            ? HEALTHY_CHECK_INTERVAL
            : getRetryDelay();

        const retryTimer = window.setTimeout(check, delay);

        return () => window.clearTimeout(retryTimer);
    }, [check, status]);

    return { status, retry: check };
};

