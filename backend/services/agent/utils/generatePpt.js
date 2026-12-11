import pptxgen from "pptxgenjs";

const DEFAULT = {
    blue: "4F8A65", purple: "6B8E78", cyan: "36AFA0",
    amber: "E9B949", dark: "183C32", bg: "F7FAF5",
    white: "FFFFFF", text: "20352B", muted: "718A7C",
    border: "DFE9E0"
};

const HEADING_FONT = "Georgia";
const BODY_FONT = "Aptos";
const SW = 13.333;

const getColors = (theme = {}) => {
    const t = theme.colors || {};
    const keys = {
        blue: "primary", purple: "secondary", cyan: "accent",
        amber: "highlight", dark: "darkBackground", bg: "background",
        white: "surface", text: "text", muted: "muted", border: "border"
    };

    return Object.fromEntries(
        Object.entries(keys).map(([key, source]) => [
            key,
            /^[0-9a-f]{6}$/i.test(t[source] || "")
                ? t[source] : DEFAULT[key]
        ])
    );
};

const text = (slide, value, opts = {}) =>
    slide.addText(value, {
        fontFace: BODY_FONT,
        margin: 0,
        breakLine: false,
        ...opts
    });

const heading = (slide, value, opts = {}) =>
    text(slide, value, {
        fontFace: HEADING_FONT,
        bold: true,
        ...opts
    });

const shape = (slide, ppt, type, x, y, w, h, color, transparency = 0) =>
    slide.addShape(type, {
        x, y, w, h,
        fill: { color, transparency },
        line: { color, transparency: 100 }
    });

// ========================================
// MAIN GENERATOR
// ========================================

export const generatePpt = async (data) => {
    const ppt = new pptxgen();
    const C = getColors(data?.theme);

    ppt.layout = "LAYOUT_WIDE";
    ppt.author = ppt.company = "OrchestrAI";
    ppt.title = data?.title || "Presentation";

    ppt.theme = {
        headFontFace: HEADING_FONT,
        bodyFontFace: BODY_FONT,
        lang: "en-US"
    };

    addCover(ppt, data, C);

    (data?.slides || []).forEach((s, i) =>
        addContent(ppt, s, i + 1, data.slides.length, C)
    );

    addClosing(ppt, C);

    return ppt;
};

// ========================================
// COVER
// ========================================

const addCover = (ppt, data, C) => {
    const s = ppt.addSlide();

    s.background = { color: C.bg };

    shape(s, ppt, ppt.ShapeType.rect, 0, 0, SW, 0.07, C.blue);

    // Decorative elements
    shape(s, ppt, ppt.ShapeType.ellipse, 9, 0.8, 4, 4, C.blue, 55);
    shape(s, ppt, ppt.ShapeType.ellipse, 9.8, 1.5, 3, 3, C.cyan, 40);
    shape(s, ppt, ppt.ShapeType.ellipse, 9.3, 3.5, 2, 2, C.amber, 30);

    // Brand label
    shape(s, ppt, ppt.ShapeType.roundRect,
        0.85, 0.9, 2.8, 0.42, C.white);

    text(s, "ORCHESTRAI / PRESENTATION", {
        x: 1, y: 1.04, w: 2.5, h: 0.12,
        fontSize: 8, bold: true, charSpacing: 1,
        color: C.text
    });

    // Main title
    heading(s, data?.title || "Untitled Presentation", {
        x: 0.85, y: 2, w: 7.5, h: 1.6,
        fontSize: 36, color: C.text,
        valign: "mid", fit: "shrink"
    });

    shape(s, ppt, ppt.ShapeType.roundRect,
        0.88, 3.9, 0.85, 0.07, C.cyan);

    // Subtitle
    text(s, data?.subtitle || "", {
        x: 0.88, y: 4.3, w: 6.8, h: 0.9,
        fontSize: 16, color: C.muted, fit: "shrink"
    });

    text(s, "CRAFTED WITH ORCHESTRAI", {
        x: 0.88, y: 6.95, w: 4, h: 0.2,
        fontSize: 8, bold: true, charSpacing: 1.2,
        color: C.muted
    });
};

// ========================================
// CONTENT
// ========================================

const addContent = (ppt, data, page, total, C) => {
    const s = ppt.addSlide();

    s.background = { color: C.bg };

    const left = 0.7, width = 11.93;
    const points = (data?.points || []).slice(0, 6);
    const cardW = (width - 0.25) / 2;
    const cardH = points.length > 4 ? 1.25 : 1.65;
    const accents = [C.blue, C.purple, C.cyan, C.amber];

    shape(s, ppt, ppt.ShapeType.rect, 0, 0, SW, 0.055, C.blue);

    text(s, "ORCHESTRAI / KEY INSIGHTS", {
        x: left, y: 0.48, w: 4, h: 0.2,
        fontSize: 8, bold: true, charSpacing: 1.2,
        color: C.purple
    });

    text(s, `${page} / ${total}`, {
        x: 11.5, y: 0.48, w: 1.1, h: 0.2,
        fontSize: 9, bold: true, color: C.blue,
        align: "right"
    });

    heading(s, data?.title || "Untitled Section", {
        x: left, y: 0.98, w: width, h: 0.7,
        fontSize: 26, color: C.text, fit: "shrink"
    });

    shape(s, ppt, ppt.ShapeType.roundRect,
        left, 1.8, 0.7, 0.06, C.purple);

    // Content cards
    points.forEach((point, i) => {
        const row = Math.floor(i / 2);
        const col = i % 2;
        const wide = points.length % 2 === 1 && i === points.length - 1;

        const x = wide ? left : left + col * (cardW + 0.25);
        const w = wide ? width : cardW;
        const y = 2.15 + row * (cardH + 0.18);
        const accent = accents[i % 4];

        // Card
        shape(s, ppt, ppt.ShapeType.roundRect,
            x, y, w, cardH, C.white);

        // Accent stripe
        shape(s, ppt, ppt.ShapeType.roundRect,
            x + 0.04, y + 0.2, 0.055, cardH - 0.4, accent);

        // Number badge
        shape(s, ppt, ppt.ShapeType.roundRect,
            x + 0.25, y + 0.22, 0.42, 0.32, accent);

        text(s, String(i + 1).padStart(2, "0"), {
            x: x + 0.25, y: y + 0.32,
            w: 0.42, h: 0.1,
            fontSize: 9, bold: true,
            color: "FFFFFF", align: "center"
        });

        // Point
        text(s, String(point), {
            x: x + 0.85, y: y + 0.12,
            w: w - 1.1, h: cardH - 0.24,
            fontSize: 15, color: C.text,
            valign: "mid", fit: "shrink"
        });
    });

    // Footer separator
    s.addShape(ppt.ShapeType.line, {
        x: left, y: 6.92, w: width, h: 0,
        line: { color: C.border, width: 1 }
    });

    text(s, "ORCHESTRAI", {
        x: left, y: 7.08, w: 2.5, h: 0.15,
        fontSize: 8, bold: true, charSpacing: 1,
        color: C.muted
    });

    text(s, "IDEAS INTO IMPACT", {
        x: 9.5, y: 7.08, w: 3.1, h: 0.15,
        fontSize: 8, charSpacing: 1,
        color: C.muted, align: "right"
    });
};

// ========================================
// CLOSING
// ========================================

const addClosing = (ppt, C) => {
    const s = ppt.addSlide();

    s.background = { color: C.bg };

    shape(s, ppt, ppt.ShapeType.rect, 0, 0, SW, 0.07, C.purple);

    // Decorative elements
    shape(s, ppt, ppt.ShapeType.ellipse,
        9.3, 0.8, 3.4, 3.4, C.blue, 60);

    shape(s, ppt, ppt.ShapeType.ellipse,
        10, 1.5, 2.5, 2.5, C.cyan, 45);

    text(s, "THANK YOU", {
        x: 0, y: 2.2, w: SW, h: 0.25,
        fontSize: 10, bold: true, charSpacing: 3,
        color: C.cyan, align: "center"
    });

    heading(s, "Ideas into impact.", {
        x: 1, y: 2.8, w: 11.33, h: 0.9,
        fontSize: 38, color: C.text,
        align: "center", fit: "shrink"
    });

    shape(s, ppt, ppt.ShapeType.roundRect,
        6.1, 4, 1.1, 0.07, C.blue);

    text(s, "Questions • Discussion • Next Steps", {
        x: 2, y: 4.45, w: 9.33, h: 0.35,
        fontSize: 14, color: C.muted,
        align: "center"
    });

    text(s, "CRAFTED WITH ORCHESTRAI", {
        x: 0, y: 6.95, w: SW, h: 0.2,
        fontSize: 8, charSpacing: 1.5,
        color: C.muted, align: "center"
    });
};