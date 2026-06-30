import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications } from '../../store/slices/notificationSlice';
import { formatDate } from '../../utils/constants';
import api from '../../api/axios';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((s) => s.notification);

  useEffect(() => { dispatch(fetchNotifications()); }, [dispatch]);

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    dispatch(fetchNotifications());
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Notifications {unreadCount > 0 && <span className="text-sm bg-red-500 text-white px-2 py-0.5 rounded-full ml-2">{unreadCount}</span>}</h1>
        {unreadCount > 0 && <button onClick={markAllRead} className="btn-secondary text-sm">Mark All Read</button>}
      </div>
      <div className="space-y-3">
        {items.map((n) => (
          <div key={n._id} className={`card p-4 ${!n.isRead ? 'border-l-4 border-l-primary-600' : ''}`}>
            <div className="flex justify-between">
              <h3 className="font-semibold">{n.title}</h3>
              <span className="text-xs text-gray-400">{formatDate(n.createdAt)}</span>
            </div>
            <p className="text-gray-600 text-sm mt-1">{n.message}</p>
          </div>
        ))}
        {items.length === 0 && <p className="text-gray-500 text-center py-8">No notifications.</p>}
      </div>
    </div>
  );
}
