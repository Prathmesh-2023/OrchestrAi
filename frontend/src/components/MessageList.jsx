import { useSelector } from "react-redux";
import MessageBubble from "./MessageBubble";
import LoadingAnimation from "./LoadingAnimation";
import { useRef } from "react";
import { useEffect } from "react";
import { Code2, Globe, MessageSquare } from "lucide-react";

const suggestions = [
    { text: "Write a Netflix clone", icon: Code2 },
    { text: "Explain Redis", icon: Globe },
    { text: "Build a dashboard", icon: MessageSquare }
];

function MessageList({ onSuggest }) {
    const { selectedConversation } = useSelector(
        state => state.conversation
    );

    const { messages, isLoading } = useSelector(
        state => state.message
    );
    const bottomRef = useRef(null)
    const messageList = Array.isArray(messages) ? messages : [];

    useEffect(()=>{
        requestAnimationFrame(()=>{
            bottomRef.current.scrollIntoView({
                behavior: "smooth",
                block: "end"
            })
        })
    }, [messages?.length, isLoading])

    return (
        <div className="message-scroll flex-1 min-h-0 overflow-y-auto">
            <div className="content-column h-full">
                {messageList.length === 0 && !isLoading ? (
                    <div className="empty-state">
                        <h1 className="empty-title">What should we make?</h1>
                        <p className="empty-support">Pick an agent below, or let Auto route your request.</p>
                        <div className="suggestion-row">
                            {suggestions.map(({ text, icon: Icon }) => (
                                <button key={text} type="button" className="suggestion-chip" onClick={() => onSuggest(text)}>
                                    <Icon size={14} />
                                    {text}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="message-stack" style={{ paddingBottom: 24 }}>
                        {messageList.map((msg, i) => (
                            <MessageBubble key={msg._id || i} role={msg?.role} content={msg?.content} images={msg?.images || []} />
                        ))}
                        {isLoading && <LoadingAnimation />}
                    </div>
                )}
                <div ref={bottomRef}></div>
            </div>
        </div>
    );
}

export default MessageList;