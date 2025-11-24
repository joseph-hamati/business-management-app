import React, { useContext, useState } from 'react';
import { AuthContext } from '../utils/AuthContext';

export const Notifications = () => {
  const { notifications, markAllRead } = useContext(AuthContext);
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="relative">
      <button
        onClick={() => {
          setOpen(!open);
          if (!open) markAllRead();
        }}
        className="relative bg-transparent p-2 rounded hover:bg-gray-200"
        title="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 text-xs bg-red-600 text-white rounded-full px-1">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded shadow-lg z-50">
          <div className="p-3 border-b">
            <strong>Notifications</strong>
          </div>
          <div className="max-h-64 overflow-auto">
            {notifications.length === 0 && (
              <div className="p-3 text-sm text-gray-500">No notifications</div>
            )}
            {notifications.map((n) => (
              <div key={n.id} className="p-3 border-b hover:bg-gray-50">
                <div className="text-sm font-medium">{n.title}</div>
                <div className="text-xs text-gray-600">{n.content}</div>
                <div className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default Notifications;
