
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../../utils/firebase";
import api from "../../utils/axios.js";
import { FcGoogle } from "react-icons/fc";
import { useDispatch, useSelector } from "react-redux";

import { setUserData } from "../redux/userSlice.js";
import SideBar from "../components/SideBar.jsx";
import ChatArea from "../components/ChatArea.jsx";
import Artifact from "../components/Artifact.jsx";

function Home() {
    const { userData } = useSelector(state => state.user);
    const dispatch = useDispatch();

    // Backend Login
    const handleLogin = async (token) => {
        try {
            const { data } = await api.post("/api/auth/login", { token });
            dispatch(setUserData(data));
        } catch (error) {
            console.error(
                "Backend login failed:",
                error.response?.data ?? error.message
            );
        }
    };

    // Google Login
    const googleLogin = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const token = await result.user.getIdToken();

            console.log("Firebase user:", result.user.uid);
            await handleLogin(token);
        } catch (error) {
            console.error("Google sign-in failed:", error);
        }
    };

    return (
        <div className="flex w-full h-screen overflow-hidden bg-[#0d0f14] text-white">

            {/* Sidebar */}
            <SideBar />

            {/* Main Workspace */}
            <div className="flex flex-1 min-w-0 h-full overflow-hidden">

                {/* Chat Area */}
                <div className="flex-1 min-w-0 h-full overflow-hidden">
                    <ChatArea />
                </div>

                {/* Artifact Panel */}
                <Artifact />

            </div>

            {/* Login Modal */}
            {!userData && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur">
                    <div className="w-[340px] bg-[#13151c] border border-white/[0.08] rounded-2xl p-7 flex flex-col gap-5">

                        <div className="flex flex-col gap-1">
                            <h2 className="text-[17px] font-semibold text-slate-100 tracking-tight">
                                Welcome to CortexAI
                            </h2>

                            <p className="text-[13px] text-slate-500">
                                Please login to continue using the app.
                            </p>
                        </div>

                        <button
                            onClick={googleLogin}
                            className="w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-white bg-black/90 hover:bg-gray-200 hover:text-black transition-all duration-150 cursor-pointer"
                        >
                            <FcGoogle size={15} />
                            Continue With Google
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

export default Home;
