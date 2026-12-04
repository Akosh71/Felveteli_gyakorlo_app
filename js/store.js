/* FelviStart — localStorage state (prototype auth + progress) */

window.FelviStore = (() => {
  const KEY = "felvistart_v1";

  const defaultState = () => ({
    users: {},
    sessionUserId: null,
  });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch {
      return defaultState();
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function uid() {
    return `u_${Math.random().toString(36).slice(2, 10)}`;
  }

  function inviteCode() {
    return Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  function currentUser() {
    const state = load();
    if (!state.sessionUserId) return null;
    return state.users[state.sessionUserId] || null;
  }

  function updateUser(mutator) {
    const state = load();
    const id = state.sessionUserId;
    if (!id || !state.users[id]) return null;
    state.users[id] = mutator({ ...state.users[id] });
    save(state);
    return state.users[id];
  }

  function register({ name, email, password, role }) {
    const state = load();
    const exists = Object.values(state.users).find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) throw new Error("Ez az e-mail már regisztrálva van.");

    const id = uid();
    const user = {
      id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: role === "parent" ? "parent" : "student",
      examTrack: null,
      grade: "",
      examDate: "",
      plan: "basic",
      xp: 0,
      inviteCode: inviteCode(),
      linkedChildren: [],
      completedPapers: {},
      inProgress: {},
      dailyChallengeDone: null,
      createdAt: Date.now(),
    };
    state.users[id] = user;
    state.sessionUserId = id;
    save(state);
    return user;
  }

  function login({ email, password }) {
    const state = load();
    const user = Object.values(state.users).find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (!user || user.password !== password) {
      throw new Error("Hibás e-mail vagy jelszó.");
    }
    state.sessionUserId = user.id;
    save(state);
    return user;
  }

  function logout() {
    const state = load();
    state.sessionUserId = null;
    save(state);
  }

  function setTrack(examTrack, extras = {}) {
    return updateUser((u) => ({
      ...u,
      examTrack,
      grade: extras.grade ?? u.grade,
      examDate: extras.examDate ?? u.examDate,
    }));
  }

  function setPlan(plan) {
    return updateUser((u) => ({ ...u, plan }));
  }

  function addXp(amount) {
    return updateUser((u) => ({ ...u, xp: (u.xp || 0) + amount }));
  }

  function canAccessPaper(user, paper) {
    if (!user) return false;
    if (user.plan === "advanced") return true;
    // Basic: 1 próba-feladatsor / tárgy
    return !!paper.isFreeTrial;
  }

  function saveProgress(paperId, payload) {
    return updateUser((u) => ({
      ...u,
      inProgress: {
        ...u.inProgress,
        [paperId]: { ...payload, updatedAt: Date.now() },
      },
    }));
  }

  function completePaper(paperId, result) {
    return updateUser((u) => {
      const xpGain = Math.max(15, Math.round((result.score / Math.max(result.maxScore, 1)) * 40));
      const today = new Date().toISOString().slice(0, 10);
      const challengeBonus =
        u.dailyChallengeDone === today ? 0 : 20;
      const inProgress = { ...u.inProgress };
      delete inProgress[paperId];
      return {
        ...u,
        xp: (u.xp || 0) + xpGain + challengeBonus,
        dailyChallengeDone: today,
        completedPapers: {
          ...u.completedPapers,
          [paperId]: {
            ...result,
            completedAt: Date.now(),
            xpGain: xpGain + challengeBonus,
          },
        },
        inProgress,
      };
    });
  }

  function linkChildByCode(code) {
    const state = load();
    const parent = state.users[state.sessionUserId];
    if (!parent || parent.role !== "parent") {
      throw new Error("Csak szülői fiókból lehet összekapcsolni.");
    }
    const child = Object.values(state.users).find(
      (u) => u.role === "student" && u.inviteCode === code.trim().toUpperCase()
    );
    if (!child) throw new Error("Érvénytelen meghívó kód.");
    if (parent.linkedChildren.includes(child.id)) {
      throw new Error("Ez a gyermek már kapcsolva van.");
    }
    parent.linkedChildren = [...parent.linkedChildren, child.id];
    state.users[parent.id] = parent;
    save(state);
    return child;
  }

  function getLinkedChildren() {
    const state = load();
    const parent = currentUser();
    if (!parent) return [];
    return parent.linkedChildren
      .map((id) => state.users[id])
      .filter(Boolean);
  }

  return {
    load,
    currentUser,
    register,
    login,
    logout,
    setTrack,
    setPlan,
    addXp,
    canAccessPaper,
    saveProgress,
    completePaper,
    linkChildByCode,
    getLinkedChildren,
    updateUser,
  };
})();
