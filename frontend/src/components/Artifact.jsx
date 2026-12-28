import { useSelector } from "react-redux";
import { Check, Code2, Copy, Eye, PanelRightClose, PanelRightOpen, Rotate3D, X } from "lucide-react";
import { AnimatePresence, easeInOut, motion } from "motion/react"
import { useState } from "react";
import { Editor } from "@monaco-editor/react"

function Artifact() {
    const { artifacts } = useSelector(state => state.message);
    const [collapsed, setCollapsed] = useState(false)
    const currentArtifact = artifacts?.[0];
    const [tab, setTab] = useState("code")
    const [activeFile, setActiveFile] = useState(0)
    const [copied, setCopied] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)

    if (!artifacts || artifacts.length === 0) return null;

    const file = artifacts[0]?.files?.[activeFile]
    const htmlFile = artifacts[0]?.files?.find(f => f.name === "index.html")
    const cssFile = artifacts[0]?.files?.find(f => f.name === "style.css")
    const jsFile = artifacts[0]?.files?.find(f => f.name === "script.js")

    const canPreview = Boolean(htmlFile)

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(file?.content || "");
            setCopied(true);

            setTimeout(() => {
                setCopied(false);
            }, 2000);
        } catch (error) {
            console.error("Failed to copy code:", error);
        }
    };

    const previewDoc = (() => {
        let html = htmlFile?.content || "";

        // Inject CSS
        if (cssFile?.content) {
            if (/<\/head>/i.test(html)) {
                html = html.replace(
                    /<\/head>/i,
                    `<style>${cssFile.content}</style></head>`
                );
            } else {
                html = `<style>${cssFile.content}</style>${html}`;
            }
        }

        // Inject JavaScript
        if (jsFile?.content) {
            if (/<\/body>/i.test(html)) {
                html = html.replace(
                    /<\/body>/i,
                    `<script>${jsFile.content}<\/script></body>`
                );
            } else {
                html += `<script>${jsFile.content}<\/script>`;
            }
        }

        return html;
    })();

    const detectLanguage = (filename = "") => {
        const extension = filename.split(".").pop()?.toLowerCase();

        const languages = {
            html: "html",
            css: "css",
            js: "javascript",
            jsx: "javascript",
            ts: "typescript",
            tsx: "typescript",
            json: "json",
            py: "python",
            java: "java",
            cpp: "cpp",
            c: "c"
        };

        return languages[extension] || "plaintext"
    }

    const PanelContent = ({ onClose, forceExpanded = false }) => {
        return (
            <>
                {(!collapsed || forceExpanded)
                    ?
                    <div className="flex flex-col h-full bg-[var(--sidebar)]">

                        <div className="h-14 px-4 border-b border-white/[0.06] flex items-center gap-3 shrink-0">

                            <button className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0" onClick={onClose ?? (() => setCollapsed(true))}>
                                {onClose ? <X size={15} /> : <PanelRightClose size={16} />}
                            </button>

                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                <div className="flex items-center justify-center w-6 h-6 rounded-md bg-white/10 border border-white/10 shrink-0">
                                    <Code2 className="text-[var(--secondary)]" size={12} />
                                </div>
                                <div className="text-[13px] font-medium text-slate-200 truncate">
                                    {currentArtifact?.title || "No artifact selected"}
                                </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                                <button
                                    onClick={() => handleCopy()}
                                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] rounded-lg transition-colors duration-150 bg-transparent border-none cursor-pointer"
                                >
                                    {copied
                                        ? <Check size={15} />
                                        : <Copy size={15} />
                                    }
                                </button>
                            </div>

                            {canPreview &&
                                <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg">
                                    <button
                                        onClick={() => setTab("code")}
                                        className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150
                                        ${tab === "code" ? "bg-[var(--text)] !text-[var(--bg)]" : "text-slate-500 hover:text-slate-200"}`}
                                    >
                                        <Code2 size={11} /> Code
                                    </button>

                                    <button
                                        onClick={() => setTab("preview")}
                                        className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors duration-150
                                        ${tab === "preview" ? "bg-[var(--text)] !text-[var(--bg)]" : "text-slate-500 hover:text-slate-200"}`}
                                    >
                                        <Eye size={12} /> Preview
                                    </button>
                                </div>}

                        </div>

                        {tab === "code" && (
                            <div className="flex h-auto border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
                                {artifacts[0]?.files?.map((f, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setActiveFile(index)}
                                        className={`px-4 py-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 border-r border-white/[0.05] relative cursor-pointer bg-transparent ${
                                            activeFile === index
                                                ? "text-[var(--secondary)]"
                                                : "text-slate-500 hover:text-slate-300"
                                        }`}
                                    >
                                        {f?.name}

                                        {activeFile === index && (
                                            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--text)] !text-[var(--bg)] rounded-full" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="flex-1 overflow-hidden">
                            {(tab === "preview" && canPreview)
                                ?
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.5 }}
                                    className="w-full h-full"
                                >
                                    <iframe
                                        title="preview"
                                        srcDoc={previewDoc}
                                        sandbox="allow-scripts"
                                        className="w-full h-full bg-white"
                                    />
                                </motion.div>
                                :
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.5 }}
                                    className="w-full h-full"
                                >
                                    <Editor
                                        theme="vs-dark"
                                        language={detectLanguage(file?.name)}
                                        value={file?.content || ""}
                                        options={{
                                            readOnly: true,
                                            minimap: { enabled: false },
                                            fontSize: 13,
                                            wordWrap: "on",
                                            automaticLayout: true,
                                            scrollBeyondLastLine: false,
                                            padding: { top: 16 },
                                            lineNumbers: "on",
                                            renderLineHighlight: "none"
                                        }}
                                    />
                                </motion.div>
                            }
                        </div>

                    </div>
                    :
                    <div className="hidden lg:flex h-full border border-white/[0.06] bg-[var(--sidebar)] flex-col items-center py-4 gap-3 shrink-0">
                        <button className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0" onClick={() => setCollapsed(false)}>
                            <PanelRightOpen size={16} />
                        </button>

                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            <div
                                className="text-[10px] font-medium text-slate-600 tracking-widest uppercase whitespace-nowrap"
                                style={{
                                    writingMode: "vertical-lr",
                                    transform: "rotate(180deg)"
                                }}
                            >
                                {currentArtifact?.title || "No artifact selected"}
                            </div>
                        </div>
                    </div>}
            </>
        )
    }

    return (
        <>
            <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden fixed bottom-24 right-4 z-30 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--text)] !text-[var(--bg)] hover:opacity-90 text-[12px] font-medium shadow-lg shadow-black/40 border-none cursor-pointer transition-colors duration-150"
            >
                <Code2 size={13} />
                View Code
            </button>

            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setMobileOpen(false)}
                            className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            className="lg:hidden fixed inset-y-0 right-0 z-50 w-[88vw] max-w-[420px] border-l border-white/[0.06] overflow-hidden"
                        >
                            <PanelContent
                                onClose={() => setMobileOpen(false)}
                                forceExpanded={true}
                            />
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <motion.div
                initial={{ width: 400 }}
                animate={{ width: collapsed ? 48 : 400 }}
                transition={{
                    duration: 0.5,
                    ease: easeInOut
                }}
                className="hidden lg:flex h-full border-l border-white/[0.06] flex-col overflow-hidden shrink-0 w-[250px]"
            >
                <PanelContent />
            </motion.div>
        </>
    );
}

export default Artifact;