import React from "react";
import { useNotificationStore } from "../../store/notification.store";
import { AlertCircle, WifiOff, X } from "lucide-react";

const GlobalAlert = () => {
  const { isBackendDown, alerts, removeAlert } = useNotificationStore();

  if (!isBackendDown && alerts.length === 0) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] w-full max-w-lg space-y-2 px-4 transition-all duration-300">
      {/* Persistent Connectivity Warning */}
      {isBackendDown && (
        <div className="bg-red-600 text-white p-4 rounded-lg shadow-2xl border border-red-500 flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="p-2 bg-red-700 rounded-full text-white">
            <WifiOff className="h-6 w-6 shrink-0" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-lg">System Offline</p>
            <p className="text-sm opacity-90">Cannot reach the backend services. Please check your connection.</p>
          </div>
        </div>
      )}

      {/* Dynamic Alerts */}
      {alerts.map((alert) => (
        <div 
          key={alert.id}
          className={`p-4 rounded-lg shadow-xl border flex items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-200 ${
            alert.type === 'error' ? 'bg-red-50 border-red-200 text-red-900' : 
            alert.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-900' : 
            'bg-blue-50 border-blue-200 text-blue-900'
          }`}
        >
          <div className={`p-2 rounded-full ${
             alert.type === 'error' ? 'bg-red-100' : 
             alert.type === 'warning' ? 'bg-amber-100' : 
             'bg-blue-100'
          }`}>
            <AlertCircle className={`h-5 w-5 shrink-0 ${
               alert.type === 'error' ? 'text-red-600' : 
               alert.type === 'warning' ? 'text-amber-600' : 
               'text-blue-600'
            }`} />
          </div>
          <p className="text-sm font-medium flex-1">{alert.message}</p>
          <button 
            onClick={() => removeAlert(alert.id)}
            className="p-1 hover:bg-black/5 rounded transition-colors"
          >
            <X className="h-5 w-5 opacity-50 hover:opacity-100" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default GlobalAlert;
