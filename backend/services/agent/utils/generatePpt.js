import pptxgen from "pptxgenjs";

export const THEMES = {
    startup: { name: "Startup Pitch", bg: "0E0F13", panel: "1A1C23", ink: "F5F5F2", muted: "A4A7B3", accent: "FF6B4A", alt: "FFC857", head: "Trebuchet MS", body: "Calibri", label: "Calibri" },
    business: { name: "Business", bg: "FFFFFF", panel: "F1F4F8", ink: "0F1F3A", muted: "55647C", accent: "1F5AA6", alt: "0F8B8D", head: "Calibri", body: "Calibri", label: "Calibri" },
    technical: { name: "Technical", bg: "121417", panel: "1C2025", ink: "E8EAED", muted: "9AA3AE", accent: "4FD1A5", alt: "6CB6FF", head: "Calibri", body: "Calibri", label: "Consolas" },
    education: { name: "Education & Research", bg: "FBF8F2", panel: "F0EADD", ink: "26231F", muted: "6B645A", accent: "9C3D2E", alt: "2F6B5F", head: "Georgia", body: "Calibri", label: "Calibri" }
};

export const generatePpt = async (deck, style, sources = []) => {
    const t = THEMES[style] || THEMES.business;
    const ppt = new pptxgen();
    ppt.layout = "LAYOUT_WIDE";
    ppt.author = ppt.company = "OrchestrAI";
    ppt.title = deck.title;
    ppt.theme = { headFontFace: t.head, bodyFontFace: t.body };

    let s;
    const text = (value, x, y, w, h, o = {}) => s.addText(value, { x, y, w, h, margin: 0, isTextBox: true, fontFace: t.body, color: t.ink, valign: "top", ...o });
    const box = (x, y, w, h, color = t.panel, type = "rect") => s.addShape(type, { x, y, w, h, fill: { color }, line: { color, transparency: 100 } });
    const page = () => { s = ppt.addSlide(); s.background = { color: t.bg }; };
    const size = (v, big, small, limit) => (v.length > limit ? small : big);
    const points = (v) => v.split(";").map((p) => p.trim()).filter(Boolean).slice(0, 4);
    const onAccent = style === "business" || style === "education" ? "FFFFFF" : "101114";

    const draw = {
        cards({ items }) {
            const w = (11.9 - 0.3 * (items.length - 1)) / items.length;
            items.forEach((it, i) => {
                const x = 0.72 + i * (w + 0.3);
                box(x, 2.6, w, 3.7);
                box(x, 2.6, w, 0.07, i % 2 ? t.alt : t.accent);
                text(it.head, x + 0.25, 3.0, w - 0.5, 0.9, { fontSize: 20, bold: true, fontFace: t.head });
                text(it.body, x + 0.25, 4.05, w - 0.5, 2.0, { fontSize: size(it.body, 16, 14, 90), color: t.muted });
            });
        },
        compare({ items }) {
            items.forEach((it, i) => {
                const x = 0.72 + i * 6.1;
                box(x, 2.5, 5.8, 3.9);
                box(x, 2.5, 0.08, 3.9, i ? t.alt : t.accent);
                text(it.head, x + 0.4, 2.85, 5.1, 0.5, { fontSize: 22, bold: true, fontFace: t.head, color: i ? t.alt : t.accent });
                text(points(it.body).map((p) => ({ text: p, options: { bullet: true, breakLine: true } })), x + 0.4, 3.65, 5.0, 2.5, { fontSize: 16, paraSpaceAfter: 12 });
            });
        },
        process({ items }) {
            const w = 11.9 / items.length;
            box(0.72 + w / 2, 3.08, w * (items.length - 1), 0.04, t.muted);
            items.forEach((it, i) => {
                const x = 0.72 + i * w;
                box(x + w / 2 - 0.4, 2.7, 0.8, 0.8, t.accent, "ellipse");
                text(String(i + 1), x + w / 2 - 0.4, 2.7, 0.8, 0.8, { fontSize: 20, bold: true, color: onAccent, align: "center", valign: "middle" });
                text(it.head, x + 0.1, 3.9, w - 0.2, 0.7, { fontSize: 17, bold: true, align: "center", fontFace: t.head });
                text(it.body, x + 0.12, 4.7, w - 0.24, 1.7, { fontSize: size(it.body, 14, 12, 80), color: t.muted, align: "center" });
            });
        },
        timeline({ items }) {
            const w = 11.9 / items.length;
            box(0.72, 3.5, 11.9, 0.05, t.accent);
            items.forEach((it, i) => {
                const x = 0.72 + i * w;
                text(it.value, x, 2.7, w - 0.2, 0.5, { fontSize: 22, bold: true, color: t.accent, fontFace: t.label });
                box(x, 3.4, 0.25, 0.25, t.alt, "ellipse");
                text(it.head, x, 4.0, w - 0.25, 0.7, { fontSize: 17, bold: true, fontFace: t.head });
                text(it.body, x, 4.8, w - 0.25, 1.6, { fontSize: size(it.body, 14, 12, 80), color: t.muted });
            });
        },
        architecture({ items }) {
            const h = (4.1 - 0.35 * (items.length - 1)) / items.length;
            items.forEach((it, i) => {
                const y = 2.4 + i * (h + 0.35);
                box(0.72, y, 11.9, h);
                text(it.head, 0.95, y, 2.4, h, { fontSize: 15, bold: true, color: t.accent, fontFace: t.label, valign: "middle" });
                const parts = points(it.body);
                const w = 8.8 / (parts.length || 1);
                parts.forEach((p, j) => s.addText(p, { shape: "roundRect", x: 3.55 + j * w, y: y + 0.12, w: w - 0.18, h: h - 0.24, rectRadius: 0.08, fill: { color: t.bg }, line: { color: t.alt, width: 1 }, fontSize: size(p, 14, 11, 28), color: t.ink, fontFace: t.body, align: "center", valign: "middle", margin: 4 }));
                if (i < items.length - 1) box(6.52, y + h + 0.04, 0.3, 0.27, t.muted, "downArrow");
            });
        },
        stats({ items }) {
            const w = 11.9 / items.length;
            items.forEach((it, i) => {
                const x = 0.72 + i * w;
                text(it.value, x, 2.7, w - 0.4, 1.4, { fontSize: size(it.value, 66, 48, 6), bold: true, color: i % 2 ? t.alt : t.accent, fontFace: t.head });
                box(x, 4.35, 0.8, 0.06, t.muted);
                text(it.head, x, 4.65, w - 0.4, 0.5, { fontSize: 19, bold: true });
                text(it.body, x, 5.25, w - 0.4, 1.1, { fontSize: 14, color: t.muted });
            });
        },
        chart({ chart }) {
            const round = chart.type === "doughnut";
            s.addChart(chart.type, [{ name: chart.unit || "Value", labels: chart.labels, values: chart.values }], {
                x: 0.72, y: 2.4, w: 11.9, h: 4.1,
                chartColors: round ? [t.accent, t.alt, t.muted, t.ink] : [t.accent],
                showValue: true, dataLabelColor: round ? onAccent : t.ink, dataLabelFontSize: 13, dataLabelFormatCode: "General",
                catAxisLabelColor: t.muted, valAxisLabelColor: t.muted, catAxisLabelFontSize: 13,
                valGridLine: { style: "none" }, valAxisHidden: true, showLegend: round, legendPos: "r", legendColor: t.ink, legendFontSize: 14,
                showTitle: Boolean(chart.unit), title: chart.unit, titleColor: t.muted, titleFontSize: 13
            });
        },
        table({ items, columns }) {
            const count = Math.max(columns.length, 2);
            const fit = (cells) => Array.from({ length: count }, (_, i) => cells[i] || "");
            const row = (cells, o) => fit(cells).map((c, i) => ({ text: c, options: { bold: i === 0, ...o } }));
            s.addTable([
                row(columns, { bold: true, color: onAccent, fill: { color: t.accent } }),
                ...items.map((it, i) => row([it.head, ...it.body.split("|").map((c) => c.trim())], { fill: { color: i % 2 ? t.bg : t.panel } }))
            ], { x: 0.72, y: 2.45, w: 11.9, fontSize: 14, color: t.ink, fontFace: t.body, rowH: 0.52, valign: "middle", border: { pt: 0.5, color: t.panel }, margin: 0.1 });
        },
        quote({ items }) {
            text("“", 0.72, 2.2, 1.2, 1.4, { fontSize: 110, color: t.accent, fontFace: "Georgia" });
            text(items[0].body, 1.9, 2.8, 9.8, 2.5, { fontSize: 30, fontFace: t.head, fit: "shrink" });
            text(items[0].head, 1.9, 5.6, 9.8, 0.4, { fontSize: 15, color: t.muted });
        }
    };

    const motif = () => {
        if (style === "technical") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) box(9.6 + i * 0.8, 1.4 + j * 0.8, 0.5, 0.5, (i + j) % 3 ? t.panel : t.accent, "roundRect");
        else if (style === "business") { box(9.2, 0, 4.13, 7.5, t.ink); box(9.2, 5.3, 4.13, 0.12, t.alt); }
        else if (style === "education") { box(9.7, 1.3, 2.8, 4.9); box(9.4, 1.0, 2.8, 4.9, t.accent); }
        else { box(9.3, 1.1, 5.2, 5.2, t.accent, "ellipse"); box(8.7, 4.4, 2, 2, t.alt, "ellipse"); }
    };

    page();
    motif();
    text(t.name, 0.8, 1.3, 6, 0.35, { fontSize: 14, color: t.accent, fontFace: t.label });
    text(deck.title, 0.8, 2.0, 7.9, 2.4, { fontSize: size(deck.title, 46, 36, 40), bold: true, fontFace: t.head, valign: "bottom" });
    text(deck.subtitle, 0.8, 4.7, 7.4, 1.1, { fontSize: 18, color: t.muted });

    deck.slides.forEach((slide, i) => {
        page();
        box(0.72, 0.5, 0.6, 0.08, t.accent);
        text(slide.title, 0.72, 0.8, 11.9, 0.65, { fontSize: size(slide.title, 32, 27, 48), bold: true, fontFace: t.head });
        text(slide.takeaway, 0.72, 1.6, 11.9, 0.45, { fontSize: 16, color: t.muted });
        draw[slide.layout](slide);
        text(`${i + 2}`, 11.9, 6.95, 0.7, 0.25, { fontSize: 11, color: t.muted, align: "right", fontFace: t.label });
        text(deck.title, 0.72, 6.95, 8, 0.25, { fontSize: 10, color: t.muted });
    });

    page();
    motif();
    text("Key takeaways", 0.8, 0.9, 7.8, 0.8, { fontSize: 36, bold: true, fontFace: t.head });
    deck.slides.slice(-3).forEach((slide, i) => {
        box(0.8, 2.3 + i * 1.25, 0.08, 0.85, t.accent);
        text(slide.takeaway || slide.title, 1.1, 2.3 + i * 1.25, 7.2, 0.85, { fontSize: 18, valign: "middle" });
    });
    if (sources.length) {
        text(sources.slice(0, 3).map((u) => ({ text: u.length > 85 ? `${u.slice(0, 84)}…` : u, options: { breakLine: true, hyperlink: { url: u } } })), 0.8, 6.3, 7.8, 0.8, { fontSize: 10, color: t.muted });
    }
    return ppt;
};