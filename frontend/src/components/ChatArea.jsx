import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import Nav from "./Nav";

import getMessages from "../features/getMessages";
import { setArtifacts, setMessages } from "../redux/messageSlice";

function ChatArea() {
    const dispatch = useDispatch();
    const [draft, setDraft] = useState("");

    const { selectedConversation } = useSelector(
        state => state.conversation
    );

    const conversationId = selectedConversation?._id;

    useEffect(() => {
        let cancelled = false;

        const fetchMessages = async () => {
            if (!conversationId) {
                dispatch(setMessages([]));
                dispatch(setArtifacts([]));
                return;
            }

            try {
                const data = await getMessages(conversationId);
                // Ignore outdated requests
                if (cancelled) return;

                // Only replace messages when the server has messages.
                // Preserve optimistic messages if the result is empty.
                if (Array.isArray(data) && data.length > 0) {
                    dispatch(setMessages(data))

                    const latestArtifactMessage = [...data]
                        .reverse()
                        .find(msg=>msg.artifacts && msg.artifacts.length > 0)

                    const artifacts = latestArtifactMessage?.artifacts;
                    
                    dispatch(setArtifacts(artifacts || []))
                }

            } catch (error) {
                if (!cancelled) {
                    console.error("Error fetching messages:", error);
                }
            }
        };

        fetchMessages();

        return () => {
            cancelled = true;
        };

    }, [conversationId, dispatch]);

    return (
        <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
            <Nav />
            <MessageList onSuggest={setDraft} />
            <ChatInput value={draft} setValue={setDraft} />
        </div>
    );
}

export default ChatArea;