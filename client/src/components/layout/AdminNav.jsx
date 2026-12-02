import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FolderGit2,
  Layers,
  Eye,
  LogOut,
  ExternalLink,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { Button } from '../common/Button';

export function AdminNav({ hasDraftChanges, onPublishSuccess }) {
  const { logout, user } = useAuth();
  const { success, error } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [isPublishing, setIsPublishing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard },
    { label: 'Profile Editor', path: '/admin/profile', icon: User },
    { label: 'Projects Manager', path: '/admin/projects', icon: FolderGit2 },
    { label: 'Content Manager', path: '/admin/content', icon: Layers },
    { label: 'Draft Preview', path: '/admin/preview', icon: Eye },
  ];

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const handlePublish = async () => {
    try {
      setIsPublishing(true);
      const res = await api.publishDraft();
      success(res.message || 'All changes have been successfully published live!');
      if (onPublishSuccess) onPublishSuccess();
    } catch (err) {
      error(err.message || 'Failed to publish changes.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      success('Logged out successfully.');
      navigate('/admin/login');
    } catch (err) {
      error('Failed to logout.');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-surface-elevated/95 backdrop-blur-md border-b border-surface-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Mode */}
        <div className="flex items-center gap-4">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-subtle border border-primary/40 flex items-center justify-center font-mono text-xs font-bold text-accent">
              ADM
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-sm text-text-primary tracking-tight">
                Enter Information
              </span>
              <span className="text-[10px] font-mono text-accent">
                Admin Control Room
              </span>
            </div>
          </Link>

          {/* Public Site Link */}
          <Link
            to="/"
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1 text-xs text-text-muted hover:text-text-primary bg-surface-card px-2.5 py-1 rounded-md border border-surface-border transition-colors"
          >
            <span>View Public Site</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-smooth ${
                  isActive(item.path)
                    ? 'bg-surface-card text-accent border border-surface-border shadow-sm'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-card/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Actions & Status */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Publish Trigger */}
          {hasDraftChanges ? (
            <Button
              variant="primary"
              size="sm"
              icon={UploadCloud}
              isLoading={isPublishing}
              onClick={handlePublish}
              className="bg-accent text-background font-semibold hover:bg-accent/90"
            >
              Publish Changes
            </Button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0F2417] text-status-success text-xs border border-[#1D4D2D]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Published Live</span>
            </div>
          )}

          {/* Logout */}
          <button
            onClick={handleLogout}
            title={`Logged in as ${user?.email || 'admin'}`}
            className="p-2 rounded-lg text-text-muted hover:text-status-error hover:bg-surface-card transition-colors"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-card"
          aria-label={mobileMenuOpen ? 'Close admin navigation' : 'Open admin navigation'}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-surface-border bg-surface-elevated px-4 pt-3 pb-6 space-y-3">
          <nav className="flex flex-col space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive(item.path)
                      ? 'bg-surface-card text-accent border border-surface-border'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-surface-border flex flex-col gap-2.5">
            {hasDraftChanges && (
              <Button
                variant="primary"
                size="sm"
                icon={UploadCloud}
                isLoading={isPublishing}
                onClick={() => {
                  setMobileMenuOpen(false);
                  handlePublish();
                }}
                className="w-full"
              >
                Publish Changes Live
              </Button>
            )}

            <div className="flex items-center justify-between pt-1">
              <Link
                to="/"
                target="_blank"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs text-text-secondary flex items-center gap-1"
              >
                <span>View Public Site</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="text-xs text-status-error flex items-center gap-1"
              >
                <LogOut className="w-3 h-3" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
