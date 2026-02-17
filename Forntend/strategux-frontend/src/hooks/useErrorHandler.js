import { useState } from "react";
import { useNotificationStore } from "../store/notification.store";

export const useErrorHandler = () => {
    const { addAlert } = useNotificationStore();
    const [error, setError] = useState(null);

    const handleError = (err) => {
        const message = err.response?.data?.message || err.message || "An unexpected error occurred";
        setError(message);
        addAlert("error", message);
    };

    const clearError = () => setError(null);

    return { error, handleError, clearError };
};
