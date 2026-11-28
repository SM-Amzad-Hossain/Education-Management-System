import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_THEMES, DEFAULT_LANGUAGES } from '../data/themesAndLanguages';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [db, setDb] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 'website' (Public Frontend Website) or 'portal' (Backend ERP Software)
  const [surfaceMode, setSurfaceMode] = useState('website');
  const [publicPage, setPublicPage] = useState('home');
  const [portalModule, setPortalModule] = useState('dashboard');
  const [authTab, setAuthTab] = useState('login');

  // Authenticated Portal User (Roles are created by Super Admin; accounts require Admin approval)
  const [authUser, setAuthUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ems_auth_user') || 'null');
    } catch {
      return null;
    }
  });

  // Active School Branch / Campus ('All' for Consolidated HQ, or specific Branch Name)
  const [activeBranch, setActiveBranch] = useState('All');

  // Theme & Language state
  const [themeId, setThemeId] = useState(() => localStorage.getItem('ems_theme') || 'royal-indigo');
  const [langCode, setLangCode] = useState(() => localStorage.getItem('ems_lang') || 'en');
  const [customLanguages, setCustomLanguages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ems_custom_langs') || '[]');
    } catch {
      return [];
    }
  });

  // Toast feedback
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev ? null : null));
    }, 3800);
  }, []);

  const allLanguages = [...DEFAULT_LANGUAGES, ...customLanguages];
  const currentTheme = DEFAULT_THEMES.find((t) => t.id === themeId) || DEFAULT_THEMES[0];
  const currentLanguage = allLanguages.find((l) => l.code === langCode) || DEFAULT_LANGUAGES[0];

  const t = useCallback(
    (key, fallback) => {
      const enDict = DEFAULT_LANGUAGES[0].dict || {};
      return currentLanguage?.dict?.[key] || enDict[key] || fallback || key;
    },
    [currentLanguage]
  );

  // Apply CSS variables whenever theme or RTL language changes
  useEffect(() => {
    localStorage.setItem('ems_theme', themeId);
    const root = document.documentElement;
    root.style.setProperty('--ems-primary', currentTheme.primary);
    root.style.setProperty('--ems-primary-hover', currentTheme.primaryHover);
    root.style.setProperty('--ems-primary-soft', currentTheme.primarySoft);
    root.style.setProperty('--ems-primary-border', currentTheme.primaryBorder);
    root.style.setProperty('--ems-accent', currentTheme.accent);
    root.style.setProperty('--ems-sidebar-bg', currentTheme.sidebarBg);
    root.style.setProperty('--ems-sidebar-surface', currentTheme.sidebarSurface);
    root.style.setProperty('--ems-page-bg', currentTheme.pageBg);
    root.setAttribute('data-dark', currentTheme.dark ? 'true' : 'false');
  }, [themeId, currentTheme]);

  useEffect(() => {
    localStorage.setItem('ems_lang', langCode);
    document.documentElement.dir = currentLanguage?.rtl ? 'rtl' : 'ltr';
  }, [langCode, currentLanguage]);

  const addCustomLanguage = useCallback(
    (langObj) => {
      const updated = [...customLanguages, langObj];
      setCustomLanguages(updated);
      localStorage.setItem('ems_custom_langs', JSON.stringify(updated));
      setLangCode(langObj.code);
      notify(`Added & switched to custom language: ${langObj.name}`);
    },
    [customLanguages, notify]
  );

  const fetchBootstrap = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Failed to load school data');
      const data = await res.json();
      setDb(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  // Generic CRUD helpers using relative /api/... endpoints
  const createRecord = async (collection, payload, successMsg) => {
    const res = await fetch(`/api/collection/${collection}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to create record');
    const created = await res.json();
    setDb((prev) => ({ ...prev, [collection]: [created, ...(prev[collection] || [])] }));
    if (successMsg) notify(successMsg);
    return created;
  };

  const updateRecord = async (collection, id, payload, successMsg) => {
    const res = await fetch(`/api/collection/${collection}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to update record');
    const updated = await res.json();
    setDb((prev) => ({
      ...prev,
      [collection]: prev[collection].map((item) => (item.id === id ? updated : item)),
    }));
    if (successMsg) notify(successMsg);
    return updated;
  };

  const deleteRecord = async (collection, id, successMsg) => {
    const res = await fetch(`/api/collection/${collection}/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete record');
    setDb((prev) => ({
      ...prev,
      [collection]: prev[collection].filter((item) => item.id !== id),
    }));
    if (successMsg) notify(successMsg, 'info');
  };

  const apiPost = async (path, body) => {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Operation failed');
    return data;
  };

  const apiPut = async (path, body) => {
    const res = await fetch(path, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Update failed');
    return data;
  };

  const activeRole = authUser?.group || null;
  const activeUser = authUser;

  const loginPortal = async (identifier, password) => {
    const data = await apiPost('/api/auth/login', { identifier, password });
    setAuthUser(data.user);
    localStorage.setItem('ems_auth_user', JSON.stringify(data.user));
    setDb((prev) => (prev ? { ...prev, users: data.users } : prev));
    const auth = db?.authorizations?.[data.user.group] || { dashboard: true };
    const startMod = auth.dashboard
      ? 'dashboard'
      : Object.keys(auth).find((k) => auth[k]) || 'dashboard';
    setPortalModule(startMod);
    setSurfaceMode('portal');
    notify(`Signed in as ${data.user.fullName} (${data.user.group})`);
    return data.user;
  };

  const logoutPortal = () => {
    setAuthUser(null);
    localStorage.removeItem('ems_auth_user');
    setAuthTab('login');
    notify('Signed out of EMS Portal', 'info');
  };

  const submitRegistrationRequest = async (payload) => {
    const data = await apiPost('/api/auth/register-request', payload);
    setDb((prev) => ({
      ...prev,
      registrationRequests: data.registrationRequests,
    }));
    notify('Registration request sent! Waiting for Admin approval to activate your account.');
    return data.request;
  };

  const approveRegistrationRequest = async (id, overrides = {}) => {
    const data = await apiPost(`/api/auth/registration-requests/${id}/approve`, {
      actorRole: activeRole,
      approvedBy: `${authUser?.fullName} (${activeRole})`,
      ...overrides,
    });
    setDb((prev) => ({
      ...prev,
      users: data.users,
      registrationRequests: data.registrationRequests,
      authorizations: data.authorizations || prev.authorizations,
    }));
    notify(`Approved & added ${data.approvedUser.fullName} as ${data.approvedUser.group}!`);
    return data.approvedUser;
  };

  const rejectRegistrationRequest = async (id, rejectionReason) => {
    const data = await apiPost(`/api/auth/registration-requests/${id}/reject`, {
      actorRole: activeRole,
      rejectedBy: `${authUser?.fullName} (${activeRole})`,
      rejectionReason,
    });
    setDb((prev) => ({
      ...prev,
      registrationRequests: data.registrationRequests,
    }));
    notify('Registration request declined', 'info');
    return data.request;
  };

  const createSystemRole = async (payload) => {
    const data = await apiPost('/api/roles', {
      actorRole: activeRole,
      ...payload,
    });
    setDb((prev) => ({
      ...prev,
      userGroups: data.userGroups,
      authorizations: data.authorizations,
    }));
    notify(`Role "${data.role.name}" created by Super Admin`);
    return data.role;
  };

  const deleteSystemRole = async (id) => {
    const res = await fetch(
      `/api/roles/${id}?actorRole=${encodeURIComponent(activeRole || '')}`,
      { method: 'DELETE' }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete role');
    setDb((prev) => ({
      ...prev,
      userGroups: data.userGroups,
      authorizations: data.authorizations,
    }));
    notify('Role removed by Super Admin', 'info');
  };

  const defaultBranchName =
    db?.branches?.[0]?.name || 'Ashburn Main Campus (HQ)';

  const matchesBranch = useCallback(
    (itemBranchName) => {
      if (activeBranch === 'All') return true;
      return (itemBranchName || defaultBranchName) === activeBranch;
    },
    [activeBranch, defaultBranchName]
  );

  const transferAcrossBranches = async (payload) => {
    const data = await apiPost('/api/branches/transfer', payload);
    setDb((prev) => ({
      ...prev,
      students: data.students,
      employees: data.employees,
      branchTransfers: data.branchTransfers,
    }));
    notify(
      `Transferred ${data.transfer.entityName} to ${data.transfer.toBranch}`
    );
    return data.transfer;
  };

  return (
    <AppContext.Provider
      value={{
        db,
        setDb,
        loading,
        error,
        fetchBootstrap,
        surfaceMode,
        setSurfaceMode,
        publicPage,
        setPublicPage,
        portalModule,
        setPortalModule,
        authUser,
        authTab,
        setAuthTab,
        loginPortal,
        logoutPortal,
        submitRegistrationRequest,
        approveRegistrationRequest,
        rejectRegistrationRequest,
        createSystemRole,
        deleteSystemRole,
        activeRole,
        activeBranch,
        setActiveBranch,
        defaultBranchName,
        matchesBranch,
        transferAcrossBranches,
        activeUser,
        themeId,
        setThemeId,
        currentTheme,
        themes: DEFAULT_THEMES,
        langCode,
        setLangCode,
        currentLanguage,
        allLanguages,
        addCustomLanguage,
        t,
        toast,
        notify,
        createRecord,
        updateRecord,
        deleteRecord,
        apiPost,
        apiPut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
