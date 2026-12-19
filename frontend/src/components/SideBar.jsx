
import { useState, useEffect } from "react";
import {
    PanelLeftIcon,
    PanelRight,
    PenSquare,
    Plus,
    MessageSquare,
    User,
    Coins,
    LogOut,
    Menu,
    X
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { getConversations } from "../features/getConversations.js";
import { createConversation } from "../features/createConversation.js";
import { logOut } from "../features/logOut.js";

import {
    addConversation,
    setConversations,
    setSelectConversation
} from "../redux/conversationSlice.js";

import { setUserData } from "../redux/userSlice.js";
import { BillingDrawer } from "./BillingDrawer.jsx";

function SideBar() {
    const [collapsed, setCollapsed] = useState(true);
    const [imageError, setImageError] = useState(false);
    const [showBilling, setShowBilling] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const dispatch = useDispatch();

    const {
        conversations = [],
        selectedConversation
    } = useSelector(state => state.conversation);

    const { userData } = useSelector(state => state.user);

    // Fetch conversations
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

    // Create conversation
    const handleCreateConversation = async () => {
        setMobileOpen(false);

        try {
            const data = await createConversation();
            if (!data) return;

            dispatch(addConversation(data));
            dispatch(setSelectConversation(data));
        } catch (error) {
            console.error("Failed to create conversation:", error);
        }
    };

    // Select conversation
    const handleSelectConversation = (conversation) => {
        dispatch(setSelectConversation(conversation));
        setMobileOpen(false);
    };

    // Logout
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

    // Conversation list
    const ConversationList = ({ compact = false }) => (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-2.5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

            {conversations.map(conv => {
                const isActive =
                    selectedConversation?._id === conv?._id;

                return (
                    <button
                        key={conv._id}
                        type="button"
                        title={conv.title || "New Chat"}
                        onClick={() => handleSelectConversation(conv)}
                        className={`flex items-center ${
                            compact
                                ? "justify-center w-10 h-10 mx-auto"
                                : "w-full gap-2.5 px-3 py-2.5"
                        } mb-1 rounded-xl border transition-colors ${
                            isActive
                                ? "bg-indigo-500/10 border-indigo-500/25 text-indigo-400"
                                : "bg-transparent border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-white"
                        }`}
                    >
                        <MessageSquare
                            size={17}
                            strokeWidth={1.8}
                            className="block shrink-0"
                        />

                        {!compact && (
                            <span className="text-[13px] font-medium truncate">
                                {conv.title || "New Chat"}
                            </span>
                        )}
                    </button>
                );
            })}

        </div>
    );

    // Expanded sidebar content
    const SidebarContent = ({ isMobile = false }) => (
        <div className="flex flex-col h-full bg-[#0d0f14]">

            {/* Header */}
            <div className="flex items-center gap-2.5 px-4 py-4 border-b border-white/[0.06]">

                <button
                    type="button"
                    title="Collapse sidebar"
                    onClick={() => setCollapsed(true)}
                    className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.05]"
                >
                    <PanelLeftIcon size={17} />
                </button>

                {isMobile && (
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05]"
                    >
                        <X size={17} />
                    </button>
                )}

                <span className="flex-1 text-base font-semibold text-slate-100">
                    CortexAI
                </span>

                <span className="text-[10px] font-medium text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                    {userData?.plan || "free"}
                </span>

                <button
                    type="button"
                    title="New conversation"
                    onClick={handleCreateConversation}
                    className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.05]"
                >
                    <PenSquare size={15} />
                </button>
            </div>

            {/* New Chat */}
            <div className="px-4 pt-4 pb-1">
                <button
                    type="button"
                    onClick={handleCreateConversation}
                    className="w-full flex items-center justify-center gap-2 text-sm font-medium text-white bg-gradient-to-br from-indigo-500 to-violet-700 rounded-xl py-[10px] hover:opacity-90 transition-opacity"
                >
                    <Plus size={15} />
                    New Chat
                </button>
            </div>

            {/* Conversation heading */}
            <div className="px-5 pt-4 pb-2 text-[10.5px] font-semibold uppercase tracking-widest text-slate-600">
                {conversations.length ? "Recents" : "No Recent Conversations"}
            </div>

            {/* Conversation list */}
            <ConversationList />

            {/* Divider */}
            <div className="mx-2.5 h-px bg-white/[0.06]" />

            {/* User profile */}
            <div className="px-3.5 py-3.5">
                {userData ? (
                    <div className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-white/[0.05]">

                        {/* Avatar */}
                        <div className="shrink-0">
                            {userData.avatar && !imageError ? (
                                <img
                                    src={userData.avatar}
                                    alt="User avatar"
                                    className="w-9 h-9 rounded-[10px] object-cover"
                                    onError={() => setImageError(true)}
                                />
                            ) : (
                                <div className="w-9 h-9 rounded-[10px] bg-white/[0.06] flex items-center justify-center">
                                    <User size={15} className="text-slate-400" />
                                </div>
                            )}
                        </div>

                        {/* User details */}
                        <div className="flex-1 min-w-0">
                            <p className="text-[13.5px] font-semibold text-slate-300 truncate">
                                {userData.name || "User"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                                { `${userData?.plan}` || "free plan"}
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-1">
                            <button
                                onClick={() => setShowBilling(true)}
                                type="button"
                                title="Coins"
                                className="flex items-center justify-center w-7 h-7 rounded-lg text-yellow-600 hover:bg-white/[0.08]"
                            >
                                <Coins size={16} />
                            </button>

                            <button
                                type="button"
                                title="Logout"
                                onClick={handleLogout}
                                className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:bg-white/[0.08] hover:text-white"
                            >
                                <LogOut size={16} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        type="button"
                        className="w-full flex items-center justify-center text-sm text-slate-200 bg-white/[0.05] border border-white/[0.08] rounded-xl py-2.5"
                    >
                        Login
                    </button>
                )}
            </div>

        </div>
    );

    return (
        <>
            {/* Mobile menu button - always available */}
            <button
                className="lg:hidden fixed top-3.5 left-4 z-40 flex items-center justify-center w-8 h-8 rounded-lg bg-[#0d0f14] border border-white/[0.06] text-slate-400 hover:text-slate-200 transition-colors duration-150 cursor-pointer"
                onClick={() => setMobileOpen(true)}
            >
                <Menu size={14} />
            </button>

            {/* Mobile backdrop */}
            {mobileOpen && (
                <div
                    onClick={() => setMobileOpen(false)}
                    className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                />
            )}

            {/* Mobile sidebar */}
            <aside
                className={`lg:hidden fixed inset-y-0 left-0 z-50 flex flex-col w-[270px] h-screen bg-[#0d0f14] border-r border-white/[0.06] transition-transform duration-300 ${
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <SidebarContent isMobile={true} />
            </aside>

            {/* Desktop collapsed sidebar */}
            {collapsed && (
                <aside className="hidden lg:flex flex-col items-center w-[56px] h-screen shrink-0 bg-[#0d0f14] border-r border-white/[0.06] py-4 gap-1">
                    <button
                        type="button"
                        title="Expand sidebar"
                        onClick={() => setCollapsed(false)}
                        className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05]"
                    >
                        <PanelRight size={19} />
                    </button>
                    <button
                        type="button"
                        title="New chat"
                        onClick={handleCreateConversation}
                        className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05]"
                    >
                        <Plus size={19} />
                    </button>

                    <ConversationList compact />
                </aside>
            )}

            {/* Desktop expanded sidebar */}
            {!collapsed && (
                <aside className="hidden lg:flex static flex-col w-[270px] h-screen shrink-0 bg-[#0d0f14] border-r border-white/[0.06]">
                    <SidebarContent />
                </aside>
            )}

            {/* Billing drawer */}
            <BillingDrawer
                open={showBilling}
                onClose={() => setShowBilling(false)}
            />
        </>
    );
}

export default SideBar;