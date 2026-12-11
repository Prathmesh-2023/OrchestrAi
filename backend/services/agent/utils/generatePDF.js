import PDFDocument from "pdfkit";

export const generatePdf = async (data) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: "A4",
            margin: 55,
            info: {
                Author: "OrchestrAI",
                Title: data.title,
                Creator: "OrchestrAI"
            }
        });

        const chunks = [];

        doc.on("data", chunk => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", reject);

        // Warm editorial color palette
        const colors = {
            heading: "#493B46",
            accent: "#C47758",
            text: "#49443F",
            muted: "#81766C",
            light: "#F7F1E8",
            line: "#E8DED2"
        };

        const width = doc.page.width - 110;

        // Top accent
        doc.rect(0, 0, doc.page.width, 4)
            .fill(colors.accent);

        // Document header
        doc.moveDown(1.5);

        doc.font("Helvetica-Bold")
            .fontSize(26)
            .fillColor(colors.heading)
            .text(data.title || "Untitled Document", {
                align: "center",
                lineGap: 4
            });

        if (data.subtitle) {
            doc.moveDown(0.6);

            doc.font("Helvetica")
                .fontSize(11)
                .fillColor(colors.muted)
                .text(data.subtitle, {
                    align: "center",
                    lineGap: 3
                });
        }

        doc.moveDown(2);

        // Sections and bullet points
        data?.sections?.forEach((s, index) => {

            // Section heading
            doc.font("Helvetica-Bold")
                .fontSize(15)
                .fillColor(colors.heading)
                .text(`${index + 1}.  ${s.heading}`);

            doc.moveDown(0.6);

            // Bullet points
            s?.points?.forEach(p => {

                doc.font("Helvetica")
                    .fontSize(10.5)
                    .fillColor(colors.text)
                    .text("•", { continued: true })
                    .text(`  ${p}`, {
                        width,
                        lineGap: 4
                    });

                doc.moveDown(0.65);
            });

            // Section divider
            if (index !== data.sections.length - 1) {
                doc.moveDown(0.4);

                doc.moveTo(55, doc.y)
                    .lineTo(doc.page.width - 55, doc.y)
                    .lineWidth(0.6)
                    .strokeColor(colors.line)
                    .stroke();

                doc.moveDown(1.1);
            }
        });

        // Footer
        doc.font("Helvetica")
            .fontSize(9)
            .fillColor(colors.muted)
            .text("CRAFTED WITH ORCHESTRAI", 55, doc.page.height - 45, {
                width,
                align: "center",
                lineBreak: false,
                characterSpacing: 1
            });

        doc.end();
    });
};