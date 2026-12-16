import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  UserPlus,
  Pencil,
  Check,
  Trash2,
  X,
  Briefcase,
  User,
  ShieldCheck,
} from 'lucide-react';
import { useProfile, getInitials } from '../context/ProfileContext';

const QUICK_TITLES = [
  'Operations Lead',
  'Warehouse Manager',
  'Supply Chain Manager',
  'Fleet Coordinator',
];

function ProfileAvatar({ profile, size = 'md' }) {
  const dims = size === 'sm' ? 'w-8 h-8 text-[11px]' : 'w-10 h-10 text-xs';
  if (profile?.avatarUrl) {
    return (
      <img
        src={profile.avatarUrl}
        alt={`${profile.name} Profile`}
        className={`${dims} rounded-full border border-primary-container object-cover shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-full bg-gradient-to-br ${
        profile?.accent || 'from-primary to-emerald-500'
      } text-white font-bold flex items-center justify-center shadow-sm border border-white/20 shrink-0`}
    >
      {getInitials(profile?.name)}
    </div>
  );
}

export default function ProfileDropdown() {
  const {
    profiles,
    activeProfile,
    switchProfile,
    addProfile,
    updateProfile,
    deleteProfile,
  } = useProfile();

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('list'); // 'list' | 'add' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [nameInput, setNameInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [formError, setFormError] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setMode('list');
        setFormError('');
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const openAddMode = () => {
    setMode('add');
    setEditingId(null);
    setNameInput('');
    setTitleInput('Operations Manager');
    setFormError('');
  };

  const openEditMode = (profile, e) => {
    if (e) e.stopPropagation();
    setMode('edit');
    setEditingId(profile.id);
    setNameInput(profile.name);
    setTitleInput(profile.title);
    setFormError('');
  };

  const handleSaveAdd = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      setFormError('Please enter a manager name.');
      return;
    }
    addProfile({ name: nameInput, title: titleInput });
    setMode('list');
    setNameInput('');
    setTitleInput('');
    setFormError('');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      setFormError('Manager name cannot be empty.');
      return;
    }
    updateProfile(editingId, { name: nameInput, title: titleInput });
    setMode('list');
    setEditingId(null);
    setFormError('');
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-sm px-2 py-1.5 rounded-full hover:bg-surface-container-high/80 border border-transparent hover:border-outline-variant/60 transition-all cursor-pointer"
        title="Switch or edit manager profile"
      >
        <div className="text-right hidden sm:block">
          <p className="font-body-md text-body-md font-bold text-on-surface leading-tight">
            {activeProfile.name}
          </p>
          <p className="font-label-sm text-label-sm text-on-surface-variant leading-tight">
            {activeProfile.title}
          </p>
        </div>

        <ProfileAvatar profile={activeProfile} size="md" />

        <ChevronDown
          className={`w-4 h-4 text-on-surface-variant transition-transform duration-200 hidden sm:block ${
            isOpen ? 'rotate-180 text-primary' : ''
          }`}
        />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-surface/95 backdrop-blur-2xl border border-outline-variant/80 rounded-2xl shadow-2xl shadow-black/50 z-50 overflow-hidden animate-fade-in">
          {/* Active Manager Banner */}
          <div className="p-4 border-b border-outline-variant/50 bg-surface-container-low/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <ProfileAvatar profile={activeProfile} size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-bold text-on-surface text-[14px] truncate">
                    {activeProfile.name}
                  </p>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shrink-0">
                    Active
                  </span>
                </div>
                <p className="text-[12px] text-on-surface-variant truncate">
                  {activeProfile.title}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => openEditMode(activeProfile, e)}
              className="px-2.5 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
              title="Edit active name and title"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>

          {/* Add / Edit Form */}
          {(mode === 'add' || mode === 'edit') && (
            <form
              onSubmit={mode === 'add' ? handleSaveAdd : handleSaveEdit}
              className="p-4 space-y-3 bg-surface-container-low/40 border-b border-outline-variant/50"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-[13px] text-on-surface flex items-center gap-1.5">
                  {mode === 'add' ? (
                    <>
                      <UserPlus className="w-4 h-4 text-primary" />
                      <span>Add New Manager Profile</span>
                    </>
                  ) : (
                    <>
                      <Pencil className="w-4 h-4 text-primary" />
                      <span>Update Manager Details</span>
                    </>
                  )}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setMode('list');
                    setFormError('');
                  }}
                  className="text-on-surface-variant hover:text-on-surface p-1 rounded cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="text-[11px] font-bold text-on-surface-variant block mb-1">
                  Manager Name
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g., Tanisha Poojary"
                    className="w-full bg-surface-container-high border border-outline-variant rounded-lg pl-8 pr-3 py-2 text-[13px] text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                    autoFocus
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-on-surface-variant block mb-1">
                  Role / Title
                </label>
                <div className="relative">
                  <Briefcase className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="e.g., Supply Chain Manager"
                    className="w-full bg-surface-container-high border border-outline-variant rounded-lg pl-8 pr-3 py-2 text-[13px] text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {QUICK_TITLES.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setTitleInput(role)}
                      className={`text-[10px] px-2 py-0.5 rounded-full border cursor-pointer transition-colors ${
                        titleInput === role
                          ? 'bg-primary/15 text-primary border-primary/30 font-bold'
                          : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-on-surface'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {formError && <p className="text-[11px] text-error font-medium">{formError}</p>}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 bg-primary text-on-primary font-bold py-2 px-3 rounded-lg text-[12px] hover:opacity-90 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{mode === 'add' ? 'Add & Switch Profile' : 'Save Changes'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('list');
                    setFormError('');
                  }}
                  className="px-3 py-2 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-on-surface text-[12px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Profiles Switcher List */}
          <div className="p-3 space-y-1.5 max-h-60 overflow-y-auto">
            <p className="text-[10px] font-mono uppercase tracking-wider text-on-surface-variant px-1.5 pb-1">
              Manager Profiles ({profiles.length})
            </p>

            {profiles.map((p) => {
              const isActive = p.id === activeProfile.id;
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    switchProfile(p.id);
                    setMode('list');
                  }}
                  className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-primary/10 border-primary/35'
                      : 'bg-surface-container-low/60 border-outline-variant/40 hover:bg-surface-container-high'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProfileAvatar profile={p} size="sm" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-on-surface truncate flex items-center gap-1">
                        {p.name}
                        {isActive && <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />}
                      </p>
                      <p className="text-[11px] text-on-surface-variant truncate">{p.title}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => openEditMode(p, e)}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-primary/10 cursor-pointer transition-colors"
                      title="Edit name & title"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProfile(p.id);
                        }}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error/10 cursor-pointer transition-colors"
                        title="Remove profile"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer: Add New Manager Trigger */}
          {mode === 'list' && (
            <div className="p-3 border-t border-outline-variant/50 bg-surface-container-low/70">
              <button
                type="button"
                onClick={openAddMode}
                className="w-full py-2 px-3 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 font-bold text-[12px] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add New Profile as Manager</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

