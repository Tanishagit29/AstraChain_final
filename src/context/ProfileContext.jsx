import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

const PROFILES_STORAGE_KEY = 'astrachain_manager_profiles';
const ACTIVE_PROFILE_STORAGE_KEY = 'astrachain_active_profile_id';

const DEFAULT_PROFILES = [
  {
    id: 'mgr-default-1',
    name: 'Daksh Mehta',
    title: 'Operations Lead',
    avatarUrl: null,
    accent: 'from-primary to-emerald-500',
  },
];

const ACCENT_PALETTE = [
  'from-primary to-emerald-500',
  'from-sky-500 to-indigo-500',
  'from-amber-500 to-rose-500',
  'from-violet-500 to-fuchsia-500',
  'from-teal-500 to-cyan-500',
];

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const [profiles, setProfiles] = useState(() => {
    try {
      const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p) =>
            p.avatarUrl && p.avatarUrl.includes('photo-1534528741775-53994a69daeb')
              ? { ...p, avatarUrl: null }
              : p
          );
        }
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROFILES;
  });

  const [activeProfileId, setActiveProfileId] = useState(() => {
    try {
      return localStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY) || DEFAULT_PROFILES[0].id;
    } catch {
      return DEFAULT_PROFILES[0].id;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    } catch {
      // ignore
    }
  }, [profiles]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, activeProfileId);
    } catch {
      // ignore
    }
  }, [activeProfileId]);

  const activeProfile = useMemo(() => {
    return profiles.find((p) => p.id === activeProfileId) || profiles[0] || DEFAULT_PROFILES[0];
  }, [profiles, activeProfileId]);

  const switchProfile = (id) => {
    if (profiles.some((p) => p.id === id)) {
      setActiveProfileId(id);
    }
  };

  const addProfile = ({ name, title }) => {
    const cleanName = (name || '').trim();
    const cleanTitle = (title || '').trim() || 'Supply Chain Manager';
    if (!cleanName) return null;

    const newProfile = {
      id: `mgr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      title: cleanTitle,
      avatarUrl: null,
      accent: ACCENT_PALETTE[profiles.length % ACCENT_PALETTE.length],
    };

    setProfiles((prev) => [...prev, newProfile]);
    setActiveProfileId(newProfile.id);
    return newProfile;
  };

  const updateProfile = (id, { name, title }) => {
    const cleanName = (name || '').trim();
    const cleanTitle = (title || '').trim();
    if (!cleanName) return false;

    setProfiles((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              name: cleanName,
              title: cleanTitle || p.title,
            }
          : p
      )
    );
    return true;
  };

  const deleteProfile = (id) => {
    if (profiles.length <= 1) return false;
    setProfiles((prev) => {
      const remaining = prev.filter((p) => p.id !== id);
      if (activeProfileId === id && remaining.length > 0) {
        setActiveProfileId(remaining[0].id);
      }
      return remaining;
    });
    return true;
  };

  return (
    <ProfileContext.Provider
      value={{
        profiles,
        activeProfile,
        activeProfileId: activeProfile.id,
        switchProfile,
        addProfile,
        updateProfile,
        deleteProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return ctx;
}

