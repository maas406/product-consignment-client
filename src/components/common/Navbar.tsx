import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, User as UserIcon, LogOut, ChevronDown, CheckCheck, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDate } from '../../utils/formatters';

interface NavbarProps {
  onOpenMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenMobileMenu }) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getProfilePath = () => {
    if (user?.role === 'CONSIGNOR') return '/consignor/profile';
    if (user?.role === 'CONSIGNEE') return '/consignee/profile';
    return '/';
  };

  return (
    <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-xl border-b border-border px-4 lg:px-8 py-3">
      <div className="flex items-center justify-between">
        {/* Left branding mobile & Hamburger menu */}
        <div className="flex items-center gap-3">
          {onOpenMobileMenu && (
            <button
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 transition border border-border"
              aria-label="Open mobile menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold shadow-lg">
              C
            </div>
            <span className="font-extrabold text-foreground text-base">ConsignHub</span>
          </div>

          <div className="hidden sm:block text-xs text-muted-foreground">
            Welcome back, <span className="text-foreground font-semibold">{user?.firstName} {user?.lastName}</span>
          </div>
        </div>

        {/* Right menu */}
        <div className="flex items-center gap-3">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="relative p-2.5 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 transition border border-border"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-popover text-popover-foreground border border-border shadow-2xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-popover">
                  <span className="text-sm font-bold text-popover-foreground flex items-center gap-2">
                    Notifications
                    {unreadCount > 0 && (
                      <span className="bg-primary/20 text-primary text-xs px-2 py-0.5 rounded-full font-medium">
                        {unreadCount} new
                      </span>
                    )}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-primary hover:opacity-80 flex items-center gap-1 font-medium"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-border">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-muted-foreground text-xs">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => markAsRead(item.id)}
                        className={`p-4 transition cursor-pointer hover:bg-muted/50 ${
                          !item.isRead ? 'bg-primary/10' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-popover-foreground">{item.title}</p>
                          {!item.isRead && (
                            <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.message}</p>
                        <p className="text-[10px] text-muted-foreground/70 mt-1.5">{formatDate(item.createdAt)}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-3 p-1.5 pr-3 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border transition"
            >
              <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">
                {user?.firstName?.charAt(0)}
                {user?.lastName?.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-secondary-foreground leading-tight">
                  {user?.firstName} {user?.lastName}
                </p>
                <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">
                  {user?.role}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-3 w-56 rounded-2xl bg-popover text-popover-foreground border border-border shadow-2xl z-50 p-2">
                <div className="px-3 py-2 border-b border-border mb-1">
                  <p className="text-xs font-bold text-popover-foreground">{user?.firstName} {user?.lastName}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
                  <span className="mt-1 inline-block text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold border border-primary/20">
                    {user?.role}
                  </span>
                </div>

                <Link
                  to={getProfilePath()}
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-popover-foreground hover:bg-muted rounded-xl transition"
                >
                  <UserIcon className="w-4 h-4 text-muted-foreground" /> My Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 rounded-xl transition mt-1"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
