
import { useSelector } from "react-redux";

function Nav() {
    const { selectedConversation } = useSelector(
        state => state.conversation
    );

    const { messages = [] } = useSelector(
        state => state.message
    );

    return (
        <div className="workspace-header flex items-center gap-3 px-5 shrink-0">
            <div className="workspace-title">
                {selectedConversation?.title || "New Chat"}
            </div>
            <div className="message-count">
                {messages.length} {messages.length === 1 ? "message" : "messages"}
            </div>
        </div>
    );
}

export default Nav;
