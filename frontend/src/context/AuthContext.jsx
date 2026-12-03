
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check if the user is already logged in
    const checkAuth = async () => {
        try {
            const response = await apiRequest("auth/me.php");

            setUser(response.data.user);

        } catch (error) {
            console.error("Authentication check failed:", error);
            setUser(null);

        } finally {
            setLoading(false);
        }
    };

    // Check authentication when the application loads
    useEffect(() => {
        let isMounted = true;

        const initializeAuth = async () => {
            try {
                const response = await apiRequest("auth/me.php");

                if (isMounted) {
                    setUser(response.data.user);
                }

            } catch {
                if (isMounted) {
                    setUser(null);
                }

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        initializeAuth();

        return () => {
            isMounted = false;
        };
    }, []);

    // Login function
    const login = async (identifier, password) => {
        const response = await apiRequest("auth/login.php", {
            method: "POST",
            body: JSON.stringify({
                identifier,
                password
            })
        });

        setUser(response.data.user);

        return response;
    };

    // Logout function
    const logout = async () => {
        try {
            await apiRequest("auth/logout.php", {
                method: "POST"
            });

        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                checkAuth
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom authentication hook
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}
