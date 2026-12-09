
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./contexts/AuthContext";
import { PlayerProvider } from "./contexts/PlayerContext";

function App() {
    return (
        <AuthProvider>
            <PlayerProvider>
                <AppRoutes />
            </PlayerProvider>
        </AuthProvider>
    );
}

export default App;
