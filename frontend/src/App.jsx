
import { useEffect } from "react";
import Home from "./pages/Home";
import getCurrentUser from "./features/getCurrentUser.js";
import { useDispatch } from "react-redux";
import { setUserData } from "./redux/userSlice.js";
import ScheduledDowntime from "./components/ScheduledDowntime.jsx";
import { useBackendAvailability } from "./features/useBackendAvailability.js";

function App() {
  const dispatch = useDispatch();
  const { status, retry } = useBackendAvailability();

  useEffect(() => {
    if (status !== "healthy") return;

    const getUser = async ()=>{
      const data = await getCurrentUser()
      dispatch(setUserData(data))
    }
    getUser()
  }, [dispatch, status])

  if (status !== "healthy") {
    return <ScheduledDowntime status={status} onRetry={retry} />;
  }
  
  return (
    <>
      <Home></Home>
    </>
  )
}

export default App;
