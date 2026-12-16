import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import PhoneIntegrationModal from '../components/PhoneIntegrationModal';
import { useTheme } from '../context/ThemeContext';
import { useLiveNotifications } from '../context/NotificationContext';
import { useProfile, getInitials } from '../context/ProfileContext';
import {
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Bell,
  Smartphone,
  UserPlus,
  Pencil,
  Trash2,
  Check,
  ShieldCheck,
  RefreshCw,
  Wifi,
  CheckCircle2,
  Settings as SettingsIcon,
  User,
} from 'lucide-react';

const QUICK_TITLES = [
  'Operations Lead',
  'Warehouse Manager',
  'Supply Chain Manager',
  'Fleet Coordinator',
];

export default function Settings() {
  const [searchParams] = useSearchParams();
  const profileSectionRef = useRef(null);

  const { isDark, setTheme } = useTheme();
  const {
    soundEnabled,
    toggleSound,
    isWsConnected,
    nativePermission,
    requestNativeNotificationPermission,
    refreshNotifications,
    loading: notifLoading,
  } = useLiveNotifications();

  const {
    profiles,
    activeProfile,
    switchProfile,
    addProfile,
    updateProfile,
    deleteProfile,
  } = useProfile();

  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [newName, setNewName] = useState('');
  const [newTitle, setNewTitle] = useState('Supply Chain Manager');
  const [statusBanner, setStatusBanner] = useState('');

  useEffect(() => {
    if (searchParams.get('tab') === 'profile' && profileSectionRef.current) {
      profileSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [searchParams]);

  const showToastBanner = (msg) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 3500);
  };

  const handleStartEdit = (profile) => {
    setEditId(profile.id);
    setEditName(profile.name);
    setEditTitle(profile.title);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editName.trim()) return;
    updateProfile(editId, { name: editName, title: editTitle });
    setEditId(null);
    showToastBanner(`Updated manager profile "${editName.trim()}".`);
  };

  const handleAddManager = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = addProfile({ name: newName, title: newTitle });
    if (created) {
      setNewName('');
      setNewTitle('Supply Chain Manager');
      showToastBanner(`Added & switched to manager "${created.name}".`);
    }
  };

  return (
    <div className="space-y-lg">
      <PageHeader
        title="Settings & Preferences"
        subtitle="Customize theme appearance, notification chimes, mobile alerts, and manager profiles."
      />

      {statusBanner && (
        <div className="p-md rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-sm text-emerald-400 font-semibold shadow-sm animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* 1. Appearance & Theme */}
      <div className="glass-panel rounded-xl overflow-hidden border border-outline-variant/60">
        <div className="p-lg border-b border-outline-variant bg-surface-container-low/50 flex items-center gap-sm">
          <SettingsIcon className="w-5 h-5 text-primary" />
          <div>
            <h3 className="font-title-md text-title-md font-bold text-on-surface">Appearance &amp; Theme</h3>
            <p className="text-body-sm text-on-surface-variant">Choose between Dark and Light display modes across AstraChain.</p>
          </div>
        </div>

        <div className="p-lg grid grid-cols-1 sm:grid-cols-2 gap-md">
          <button
            type="button"
            onClick={() => {
              setTheme('dark');
              showToastBanner('Switched to Dark Mode.');
            }}
            className={`p-md rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
              isDark
                ? 'bg-primary/10 border-primary shadow-sm'
                : 'bg-surface-container-low border-outline-variant hover:bg-surface-container-high'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-on-surface text-[14px]">Dark Mode</p>
                <p className="text-[12px] text-on-surface-variant">Low-glare command center view</p>
              </div>
            </div>
            {isDark && <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setTheme('light');
              showToastBanner('Switched to Light Mode.');
            }}
            className={`p-md rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
              !isDark
                ? 'bg-amber-500/10 border-amber-500 shadow-sm'
                : 'bg-surface-container-low border-outline-variant hover:bg-surface-container-high'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-on-surface text-[14px]">Light Mode</p>
                <p className="text-[12px] text-on-surface-variant">Bright daylight office view</p>
              </div>
            </div>
            {!isDark && <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0" />}
          </button>
        </div>
      </div>

      {/* 2. Notifications & Mobile Alerts */}
      <div className="glass-panel rounded-xl overflow-hidden border border-outline-variant/60">
        <div className="p-lg border-b border-outline-variant bg-surface-container-low/50 flex items-center justify-between flex-wrap gap-sm">
          <div className="flex items-center gap-sm">
            <Bell className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-title-md text-title-md font-bold text-on-surface">Notifications &amp; Live Stream</h3>
              <p className="text-body-sm text-on-surface-variant">Control alert audio chimes, browser popups, and mobile phone push delivery.</p>
            </div>
          </div>

          <span
            className={`text-[11px] font-mono px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
              isWsConnected
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            {isWsConnected ? 'Live Stream Connected' : 'Auto-Sync Polling'}
          </span>
        </div>

        <div className="p-lg space-y-md">
          <div className="flex items-center justify-between flex-wrap gap-sm p-md rounded-xl bg-surface-container-low border border-outline-variant/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </div>
              <div>
                <p className="font-bold text-on-surface text-[14px]">Alert Sound Chimes</p>
                <p className="text-[12px] text-on-surface-variant">Play a subtle chime when 1-Click actions or live alerts fire.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleSound();
                showToastBanner(soundEnabled ? 'Alert chimes muted.' : 'Alert chimes enabled.');
              }}
              className={`px-md py-xs rounded-lg font-bold text-[12px] border cursor-pointer transition-all ${
                soundEnabled
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-high text-on-surface-variant border-outline-variant'
              }`}
            >
              {soundEnabled ? 'Sound On' : 'Muted'}
            </button>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-sm p-md rounded-xl bg-surface-container-low border border-outline-variant/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-on-surface text-[14px]">Browser Desktop Notifications</p>
                <p className="text-[12px] text-on-surface-variant">
                  Current status: <strong className="text-on-surface capitalize">{nativePermission}</strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                const perm = await requestNativeNotificationPermission();
                showToastBanner(`Desktop notification permission: ${perm}.`);
              }}
              disabled={nativePermission === 'granted'}
              className="px-md py-xs rounded-lg font-bold text-[12px] border border-outline-variant bg-surface-container-high hover:bg-surface-container-highest text-on-surface cursor-pointer disabled:opacity-60"
            >
              {nativePermission === 'granted' ? 'Enabled ✓' : 'Enable Browser Alerts'}
            </button>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-sm p-md rounded-xl bg-surface-container-low border border-outline-variant/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-on-surface text-[14px]">Phone Lock-Screen Alerts (NTFY &amp; Telegram)</p>
                <p className="text-[12px] text-on-surface-variant">Pair your mobile device, change NTFY topic, or send a test phone notification.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => refreshNotifications()}
                disabled={notifLoading}
                className="px-sm py-xs rounded-lg border border-outline-variant bg-surface-container-high hover:text-on-surface text-on-surface-variant text-[12px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${notifLoading ? 'animate-spin' : ''}`} />
                <span>Sync Alerts</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPhoneModal(true)}
                className="px-md py-xs rounded-lg bg-primary text-on-primary font-bold text-[12px] hover:opacity-90 cursor-pointer"
              >
                Configure Phone Alerts
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Manager Profiles */}
      <div
        ref={profileSectionRef}
        className="glass-panel rounded-xl overflow-hidden border border-outline-variant/60"
      >
        <div className="p-lg border-b border-outline-variant bg-surface-container-low/50 flex items-center gap-sm">
          <User className="w-5 h-5 text-primary" />
          <div>
            <h3 className="font-title-md text-title-md font-bold text-on-surface">Manager Profiles</h3>
            <p className="text-body-sm text-on-surface-variant">Add new manager profiles, switch the active manager, or edit names and titles.</p>
          </div>
        </div>

        <div className="p-lg grid grid-cols-1 lg:grid-cols-2 gap-lg">
          {/* Existing Profiles */}
          <div className="space-y-sm">
            <h4 className="text-label-sm font-bold uppercase text-on-surface-variant">
              Saved Profiles ({profiles.length})
            </h4>

            {profiles.map((p) => {
              const isActive = p.id === activeProfile.id;
              const isEditing = editId === p.id;

              return (
                <div
                  key={p.id}
                  className={`p-md rounded-xl border transition-all ${
                    isActive
                      ? 'bg-primary/10 border-primary/40'
                      : 'bg-surface-container-low border-outline-variant/60'
                  }`}
                >
                  {isEditing ? (
                    <form onSubmit={handleSaveEdit} className="space-y-sm">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Manager Name"
                        className="w-full bg-surface-container-high border border-outline-variant rounded-lg px-sm py-xs text-body-md text-on-surface"
                      />
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Job Title"
                        className="w-full bg-surface-container-high border border-outline-variant rounded-lg px-sm py-xs text-body-md text-on-surface"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-md py-xs rounded-lg bg-primary text-on-primary font-bold text-[12px] cursor-pointer flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditId(null)}
                          className="px-md py-xs rounded-lg bg-surface-container-high text-on-surface-variant text-[12px] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div
                        onClick={() => {
                          switchProfile(p.id);
                          showToastBanner(`Switched active manager to ${p.name}.`);
                        }}
                        className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                      >
                        <div
                          className={`w-10 h-10 rounded-full bg-gradient-to-br ${
                            p.accent || 'from-primary to-emerald-500'
                          } text-white font-bold text-xs flex items-center justify-center shrink-0`}
                        >
                          {getInitials(p.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-on-surface text-[14px] truncate flex items-center gap-1.5">
                            <span>{p.name}</span>
                            {isActive && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3" /> Active
                              </span>
                            )}
                          </p>
                          <p className="text-[12px] text-on-surface-variant truncate">{p.title}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {!isActive && (
                          <button
                            type="button"
                            onClick={() => {
                              switchProfile(p.id);
                              showToastBanner(`Switched active manager to ${p.name}.`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[11px] font-bold cursor-pointer hover:bg-primary/20"
                          >
                            Switch
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleStartEdit(p)}
                          className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 cursor-pointer"
                          title="Edit name & title"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {profiles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              deleteProfile(p.id);
                              showToastBanner(`Removed profile "${p.name}".`);
                            }}
                            className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 cursor-pointer"
                            title="Delete profile"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add New Manager Form */}
          <form
            onSubmit={handleAddManager}
            className="p-md rounded-xl bg-surface-container-low border border-outline-variant/60 space-y-md h-fit"
          >
            <h4 className="font-bold text-on-surface text-[14px] flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-primary" />
              Add New Profile as Manager
            </h4>

            <div>
              <label className="text-[12px] font-bold text-on-surface-variant block mb-1">
                Manager Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Tanisha Poojary"
                className="w-full bg-surface-container-high border border-outline-variant rounded-lg px-md py-sm text-body-md text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="text-[12px] font-bold text-on-surface-variant block mb-1">
                Job Title / Role
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Supply Chain Manager"
                className="w-full bg-surface-container-high border border-outline-variant rounded-lg px-md py-sm text-body-md text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_TITLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setNewTitle(role)}
                    className={`text-[11px] px-2.5 py-0.5 rounded-full border cursor-pointer transition-colors ${
                      newTitle === role
                        ? 'bg-primary/15 text-primary border-primary/30 font-bold'
                        : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-on-surface'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!newName.trim()}
              className="w-full bg-primary text-on-primary font-bold py-sm px-md rounded-lg text-[13px] hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add &amp; Switch Manager</span>
            </button>
          </form>
        </div>
      </div>

      <PhoneIntegrationModal isOpen={showPhoneModal} onClose={() => setShowPhoneModal(false)} />
    </div>
  );
}

