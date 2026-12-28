import { Code2, FileText, Globe, ImageIcon, MessageSquare, Mic, MicOff, Paperclip, Presentation, Send, X, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import sendMessage from "../features/sendMessage";
import { addMessage, setArtifacts, setIsLoading } from "../redux/messageSlice";
import { useDispatch, useSelector } from "react-redux";
import { createConversation } from "../features/createConversation.js";
import { updateConversation } from "../features/updateConversation.js";

import {
    addConversation,
    setConvTitle,
    setSelectConversation
} from "../redux/conversationSlice.js";
import { useRef } from "react";

function ChatInput({ value, setValue }) {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedAgent, setSelectedAgent] = useState("Auto")
    const { selectedConversation } = useSelector(
        state => state.conversation
    );
    const [selectedFile, setSelectedFile] = useState(null)
    const [listening, setListening] = useState(false)
    const recognitionRef = useRef(null)
    const fileRef = useRef(null)
    const textRef = useRef(null)
    const dispatch = useDispatch();
    const preview = useMemo(() => selectedFile?.type.startsWith("image/") ? URL.createObjectURL(selectedFile) : null, [selectedFile])

    useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

    useEffect(() => {
        const el = textRef.current
        if (!el) return
        el.style.height = "auto"
        el.style.height = `${Math.min(el.scrollHeight, 220)}px`
    }, [value])

    useEffect(()=>{
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

        if(!SpeechRecognition) return;
        
        const recognition = new SpeechRecognition()
        recognition.lang = "en-US"
        recognition.interimResults = true
        recognition.continuous = true

        recognition.onresult = (event)=>{
            let transcript = ""

            for (let index = event.resultIndex; index < event.results.length; index++) {
                
                transcript = event.results[index][0].transcript
            }
            setValue(transcript)
        }

        recognition.onend = ()=>{
            setListening(false)
        }

        recognitionRef.current = recognition
    }, [setValue])

    const toggleMic = ()=>{
        if(!recognitionRef.current) {
            setError("Voice input isn’t supported in this browser.")
            return
        }

        if(listening) {
            recognitionRef.current.stop()
            setListening(false)
        }
        else {
            recognitionRef.current.start()
            setListening(true)
        }
    }

    const handleSendMessage = async () => {
        const prompt = value.trim();
        if (!prompt || loading) return;

        dispatch(setIsLoading(true));
        setError("");

        try {
            setLoading(true);

            let conversation = selectedConversation;

            // Create conversation if none exists
            if (!conversation?._id) {
                const conv = await createConversation();

                conversation = conv

                dispatch(setSelectConversation(conv));
                dispatch(addConversation(conv));
            }

            // Update title for a new conversation
            if (conversation.title === "New Chat") {
                const title = prompt.slice(0, 20)

                await updateConversation({
                    id: conversation?._id,
                    title: title
                });

                dispatch(setConvTitle({
                    conversationId: conversation?._id,
                    title: title
                }));
            }

            const formData = new FormData()
            formData.append("prompt", prompt)
            formData.append("conversationId", conversation._id)
            formData.append("agent", selectedAgent.toLowerCase())
            if(selectedFile) {
                formData.append("file", selectedFile)
            }

            // Optimistically add user message
            dispatch(addMessage({
                role: "user",
                content: prompt
            }));

            setValue("");
            setSelectedFile(null)
            if (fileRef.current) fileRef.current.value = ""

            // Get assistant response
            const data = await sendMessage(formData);
            dispatch(setArtifacts(data.artifacts || []))
            dispatch(addMessage({
                role: "assistant",
                content: data?.answer,
                images: data?.images
            }));

        } catch (error) {
            console.error("Message sending failed:", error);
            setValue(prompt);
            setSelectedFile(selectedFile);
            setError(error.response?.data?.message || "The message didn’t send. Try again.");
        } finally {
            setLoading(false);
            dispatch(setIsLoading(false));
        }
    };

    const agents = [
        {
            id: "auto",
            color: "#e8b86d",
            hint: "Ask anything",
            icon: Zap,
            label: "Auto"
        },
        {
            id: "chat",
            color: "#9db4ff",
            hint: "What’s on your mind?",
            icon: MessageSquare,
            label: "Chat"
        },
        {
            id: "coding",
            color: "#6fd6b8",
            hint: "Describe what to build or fix",
            icon: Code2,
            label: "Coding"
        },
        {
            id: "pdf",
            color: "#f08f86",
            hint: "What should the PDF cover?",
            icon: FileText,
            label: "PDF"
        },
        {
            id: "ppt",
            color: "#f2a65a",
            hint: "What should the slides cover?",
            icon: Presentation,
            label: "PPT"
        },
        {
            id: "image",
            color: "#d69bea",
            hint: "Describe the image",
            icon: ImageIcon,
            label: "Image"
        },
        {
            id: "search",
            color: "#6cc7e8",
            hint: "What should I look up?",
            icon: Globe,
            label: "Search"
        }
    ]

    const modeIndex = Math.max(0, agents.findIndex(agent => agent.label === selectedAgent))
    const mode = agents[modeIndex]
    const size = selectedFile?.size || 0

    return (
        <div className="composer-dock">
            <div className="content-column composer" style={{ "--accent": mode.color }}>
                {selectedFile && (
                    <div className="file-preview" style={{ marginTop: 12 }}>
                        {preview
                            ? <img src={preview} alt="" className="h-10 w-10 rounded-lg object-cover" />
                            : <FileText size={18} />}
                        <div className="file-preview-copy">
                            <div className="file-preview-name">{selectedFile.name}</div>
                            <div className="file-preview-meta">
                                {size > 1048576 ? `${(size / 1048576).toFixed(1)} MB` : `${Math.ceil(size / 1024)} KB`}
                            </div>
                        </div>
                        <button type="button" className="icon-button" aria-label="Remove file"
                            onClick={() => { setSelectedFile(null); fileRef.current.value = "" }}>
                            <X size={14} />
                        </button>
                    </div>
                )}

                <textarea
                    ref={textRef}
                    className="composer-input"
                    aria-label="Message"
                    placeholder={mode.hint}
                    rows={1}
                    value={value}
                    disabled={loading}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            handleSendMessage();
                        }
                    }}
                />

                {error && <div className="composer-error" role="alert">{error}</div>}

                <div className="composer-toolbar">
                    <input type="file" accept=".pdf,image/*" hidden ref={fileRef}
                        onChange={(e) => { if (e.target.files[0]) setSelectedFile(e.target.files[0]) }} />
                    <button type="button" className="toolbar-button" aria-label="Attach a file" title="Attach a file"
                        onClick={() => fileRef.current.click()}>
                        <Paperclip size={16} />
                    </button>
                    <button type="button" className={`toolbar-button ${listening ? "is-recording" : ""}`}
                        aria-label={listening ? "Stop voice input" : "Start voice input"} aria-pressed={listening}
                        onClick={toggleMic}>
                        {listening ? <Mic size={16} /> : <MicOff size={16} />}
                    </button>

                    <div className="mode-rail" role="group" aria-label="Agent" style={{ "--mode-index": modeIndex }}>
                        {agents.map(({ id, label, icon: Icon }) => (
                            <button key={id} type="button" aria-pressed={selectedAgent === label}
                                className={`mode-button ${selectedAgent === label ? "is-active" : ""}`}
                                onClick={(e) => {
                                    setSelectedAgent(label);
                                    e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                                }}>
                                <Icon size={14} />
                                <span>{label}</span>
                            </button>
                        ))}
                    </div>

                    <button type="button" className={`send-button ${loading ? "is-sending" : ""}`}
                        aria-label="Send message" disabled={!value.trim() || loading} onClick={handleSendMessage}>
                        <Send size={15} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ChatInput;