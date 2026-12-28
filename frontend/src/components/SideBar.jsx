import { useEffect, useRef, useState } from "react";
import {
    Coins,
    LogOut,
    Menu,
    PanelLeft,
    PanelRight,
    Plus,
    User,
    X
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import { getConversations } from "../features/getConversations.js";
import { createConversation } from "../features/createConversation.js";
import { logOut } from "../features/logOut.js";
import { addConversation, setConversations, setSelectConversation } from "../redux/conversationSlice.js";
import { setUserData } from "../redux/userSlice.js";
import { BillingDrawer } from "./BillingDrawer.jsx";

function LogoMark() {
    return (
        <svg className="brand-mark" width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
            <path d="M3 6.5h8.5L21.5 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M3 13h8.5L21.5 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M3 19.5h8.5L21.5 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="22" cy="13" r="1.6" fill="currentColor" />
        </svg>
    );
}

const getConversationTimestamp = (conversation) => (
    conversation?.updatedAt || conversation?.createdAt || conversation?.timestamp || conversation?.date
);

const getDateLabel = (timestamp) => {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return null;

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

function SideBar() {
    const [collapsed, setCollapsed] = useState(true);
    const [imageError, setImageError] = useState(false);
    const [showBilling, setShowBilling] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const drawerRef = useRef(null);
    const dispatch = useDispatch();
    const { conversations = [], selectedConversation } = useSelector(state => state.conversation);
    const { userData } = useSelector(state => state.user);

    useEffect(() => {
        const fetchConversations = async () => {
            try {
                const data = await getConversations();
                dispatch(setConversations(data || []));
            } catch (error) {
                console.error("Failed to fetch conversations:", error);
            }
        };
        fetchConversations();
    }, [dispatch]);

    useEffect(() => {
        if (!mobileOpen) return undefined;
        const previousFocus = document.activeElement;
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                setMobileOpen(false);
                return;
            }
            if (event.key !== "Tab") return;
            const focusable = drawerRef.current?.querySelectorAll("button, [href], input, textarea, [tabindex]:not([tabindex='-1'])");
            if (!focusable?.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };
        document.addEventListener("keydown", onKeyDown);
        drawerRef.current?.querySelector("button")?.focus();
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            if (previousFocus instanceof HTMLElement) previousFocus.focus();
        };
    }, [mobileOpen]);

    const handleCreateConversation = async () => {
        setMobileOpen(false);
        try {
            const data = await createConversation();
            if (!data || Array.isArray(data)) return;
            dispatch(addConversation(data));
            dispatch(setSelectConversation(data));
        } catch (error) {
            console.error("Failed to create conversation:", error);
        }
    };

    const handleLogout = async () => {
        try {
            await logOut();
            dispatch(setUserData(null));
            dispatch(setConversations([]));
            dispatch(setSelectConversation(null));
            setMobileOpen(false);
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const groupedConversations = (() => {
        const hasTimestamps = conversations.some(item => getConversationTimestamp(item));
        if (!hasTimestamps) return [{ label: null, items: conversations }];

        const groups = new Map();
        conversations.forEach((conversation) => {
            const label = getDateLabel(getConversationTimestamp(conversation)) || "Recents";
            if (!groups.has(label)) groups.set(label, []);
            groups.get(label).push(conversation);
        });
        return Array.from(groups, ([label, items]) => ({ label, items }));
    })();

    const ConversationList = ({ compact = false }) => (
        <div className="conversation-list flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-3 pb-2">
            {groupedConversations.map((group) => (
                <div key={group.label || "all-conversations"}>
                    {group.label && !compact && <div className="conversation-date">{group.label}</div>}
                    {group.items.map((conversation) => {
                        const isActive = selectedConversation?._id === conversation?._id;
                        const title = conversation.title || "New chat";
                        return (
                            <button
                                key={conversation._id}
                                type="button"
                                title={title}
                                aria-current={isActive ? "page" : undefined}
                                onClick={() => {
                                    dispatch(setSelectConversation(conversation));
                                    setMobileOpen(false);
                                }}
                                className={`conversation-row ${isActive ? "is-active" : ""}`}
                            >
                                <span className="conversation-row-label">{compact ? title.slice(0, 1).toUpperCase() : title}</span>
                            </button>
                        );
                    })}
                </div>
            ))}
        </div>
    );

    const SidebarContent = ({ isMobile = false }) => (
        <div className="flex h-full flex-col">
            <div className="sidebar-header flex items-center gap-3">
                {isMobile && (
                    <button type="button" className="icon-button" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
                        <X size={17} />
                    </button>
                )}
                <LogoMark />
                <span className="sidebar-wordmark wordmark flex-1 text-[16px] tracking-[-.02em]">OrchestrAI</span>
                {!isMobile && (
                    <button type="button" className="sidebar-collapse icon-button" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar">
                        <PanelLeft size={17} />
                    </button>
                )}
            </div>

            <div className="px-3 pt-4">
                <button type="button" onClick={handleCreateConversation} className="new-chat-row" aria-label="Start a new chat">
                    <Plus size={17} />
                    <span className="new-chat-label">New chat</span>
                </button>
            </div>

            <div className="sidebar-section-label">{conversations.length ? "Recents" : "No recent conversations"}</div>
            <ConversationList />

            <div className="sidebar-footer">
                {userData ? (
                    <div className="profile-row">
                        <div className="profile-avatar">
                            {userData.avatar && !imageError ? (
                                <img src={userData.avatar} alt="User avatar" onError={() => setImageError(true)} />
                            ) : <User size={16} />}
                        </div>
                        <div className="profile-copy">
                            <div className="profile-name">{userData.name || "User"}</div>
                            <div className="profile-plan">{userData.plan || "free"} plan</div>
                        </div>
                        <div className="profile-actions">
                            <button type="button" className="icon-button" onClick={() => setShowBilling(true)} aria-label="Credits and billing" title="Credits and billing">
                                <Coins size={16} />
                            </button>
                            <button type="button" className="icon-button" onClick={handleLogout} aria-label="Log out" title="Log out">
                                <LogOut size={16} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="profile-row"><span className="profile-plan">Not signed in</span></div>
                )}
            </div>
        </div>
    );

    return (
        <>
            <button type="button" className="mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
                <Menu size={17} />
            </button>

            {mobileOpen && <div className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-hidden="true" />}
            <aside ref={drawerRef} className={`mobile-drawer ${mobileOpen ? "is-open" : ""}`} aria-label="Mobile navigation">
                <SidebarContent isMobile />
            </aside>

            <aside className={`sidebar-shell hidden lg:flex h-full shrink-0 flex-col ${collapsed ? "sidebar-collapsed" : ""}`} aria-label="Sidebar">
                <SidebarContent />
                {collapsed && (
                    <div className="absolute left-0 top-0 flex h-14 w-[68px] items-center justify-center">
                        <button type="button" className="icon-button" onClick={() => setCollapsed(false)} aria-label="Expand sidebar" title="Expand sidebar">
                            <PanelRight size={18} />
                        </button>
                    </div>
                )}
            </aside>

            <BillingDrawer open={showBilling} onClose={() => setShowBilling(false)} />
        </>
    );
}

export default SideBar;
