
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
        <div className="app-shell flex w-full h-full overflow-hidden">

            {/* Sidebar */}
            <SideBar />

            {/* Main Workspace */}
            <div className="workspace flex flex-1 min-w-0 h-full overflow-hidden">

                {/* Chat Area */}
                <div className="flex-1 min-w-0 h-full overflow-hidden">
                    <ChatArea />
                </div>

                {/* Artifact Panel */}
                <Artifact />

            </div>

            {/* Login Modal */}
            {!userData && (
                <div className="login-backdrop">
                    <div className="login-card">

                        <div className="flex flex-col gap-1">
                            <h2>
                                Welcome to OrchestrAI
                            </h2>

                            <p>
                                Please login to continue using the app.
                            </p>
                        </div>

                        <button
                            onClick={googleLogin}
                            className="login-button"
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
