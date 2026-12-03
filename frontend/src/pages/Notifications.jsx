
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import {
    Bell,
    CheckCheck,
    CalendarDays,
    HandHelping,
    Info,
    Check
} from "lucide-react";
import "./Notifications.css";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function loadNotifications() {
            try {
                const response = await apiRequest("notifications/index.php");

                if (!cancelled) {
                    setNotifications(response.data.notifications || []);
                    setUnreadCount(response.data.unread_count || 0);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to load notifications.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadNotifications();

        return () => {
            cancelled = true;
        };
    }, []);

    async function handleMarkAsRead(notificationId) {
        try {
            await apiRequest("notifications/mark-read.php", {
                method: "POST",
                body: JSON.stringify({
                    notification_id: notificationId
                })
            });

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.id === notificationId
                        ? { ...notification, is_read: 1 }
                        : notification
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));

        } catch (err) {
            setError(err.message || "Unable to update notification.");
        }
    }

    async function handleMarkAllAsRead() {
        setUpdating(true);
        setError("");

        try {
            await apiRequest("notifications/mark-all-read.php", {
                method: "POST"
            });

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    is_read: 1
                }))
            );

            setUnreadCount(0);

        } catch (err) {
            setError(err.message || "Unable to update notifications.");
        } finally {
            setUpdating(false);
        }
    }

    const getNotificationIcon = (type) => {
        switch (type?.toLowerCase()) {
            case "training":
                return <CalendarDays size={20} />;

            case "assistance":
                return <HandHelping size={20} />;

            default:
                return <Info size={20} />;
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date.replace(" ", "T")).toLocaleString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
    };

    return (
        <main className="notifications-page">

            <section className="notifications-header">
                <div>
                    <span className="notifications-label">
                        STAY UPDATED
                    </span>

                    <h1>Notifications</h1>

                    <p>
                        Keep track of your community activities and updates.
                    </p>
                </div>

                <Bell size={48} />
            </section>

            <section className="notifications-content">

                <div className="notifications-heading">
                    <div>
                        <h2>All Notifications</h2>

                        <p>
                            You have {unreadCount} unread notifications.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="mark-all-button"
                        onClick={handleMarkAllAsRead}
                        disabled={unreadCount === 0 || updating}
                    >
                        <CheckCheck size={17} />
                        {updating ? "Updating..." : "Mark All as Read"}
                    </button>
                </div>

                {error && (
                    <p className="notifications-error">{error}</p>
                )}

                {loading ? (
                    <p className="notifications-message">
                        Loading notifications...
                    </p>
                ) : notifications.length === 0 ? (
                    <div className="notifications-empty">
                        <Bell size={48} />

                        <h3>No notifications yet</h3>

                        <p>
                            You're all caught up! New updates will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="notifications-list">
                        {notifications.map((notification) => (
                            <article
                                className={`notification-card ${
                                    Number(notification.is_read) === 0
                                        ? "unread"
                                        : ""
                                }`}
                                key={notification.id}
                            >
                                <div className="notification-icon">
                                    {getNotificationIcon(notification.type)}
                                </div>

                                <div className="notification-details">
                                    <h3>{notification.title}</h3>

                                    <p>{notification.message}</p>

                                    <span className="notification-date">
                                        {formatDate(notification.created_at)}
                                    </span>
                                </div>

                                {Number(notification.is_read) === 0 && (
                                    <button
                                        type="button"
                                        className="notification-read-button"
                                        onClick={() =>
                                            handleMarkAsRead(notification.id)
                                        }
                                        aria-label="Mark notification as read"
                                    >
                                        <Check size={18} />
                                        <span>Mark as read</span>
                                    </button>
                                )}
                            </article>
                        ))}
                    </div>
                )}

            </section>
        </main>
    );
}

export default Notifications;
