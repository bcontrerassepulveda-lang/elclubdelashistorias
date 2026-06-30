const state = {
  name: "",
  role: "", // roles compatibles: estudiante/student, teacher/docente, admin/teacher_admin
  rut: "",
  email: "",
  course: "",
  allStudents: [],
  studentAccessKey: "d129",
  docenteAccessKey: "docentes123",
  stories: [],
  firebase: null,
  unsubscribeStories: null,
  presenceTimer: null,
  unsubscribePresence: null,
  selectedFile: null,
  selectedExcelFile: null,
  importPreview: null,
  challenges: [],
  titleRules: [],
  studentStats: null,
  teacherStorePreview: null,
  adminDrafts: [],
  drafts: [],
  editingDraftId: null,
  driveUploadEndpoint: "",
  driveFolderUrl: ""
};

const els = {
  syncStatus: document.querySelector("#syncStatus"),
  onlineCount: document.querySelector("#onlineCount"),
  createTab: document.querySelector("#createTab"),
  writingTab: document.querySelector("#writingTab"),
  savedTab: document.querySelector("#savedTab"),
  myCuentosTab: document.querySelector("#myCuentosTab"),
  storeTab: document.querySelector("#storeTab"),
  docenteTab: document.querySelector("#docenteTab"),
  
  studentsTab: document.querySelector("#studentsTab"),
  coursesTab: document.querySelector("#coursesTab"),
  challengesTab: document.querySelector("#challengesTab"),
  teamTab: document.querySelector("#teamTab"),
  settingsTab: document.querySelector("#settingsTab"),
  historyTab: document.querySelector("#historyTab"),
  importTab: document.querySelector("#importTab"),
  createView: document.querySelector("#crear"),
  feedView: document.querySelector("#guardados"),
  myCuentosView: document.querySelector("#miscuentos"),
  storeView: document.querySelector("#tienda"),
  docenteView: document.querySelector("#docente"),
  writingEditor: document.querySelector("#editor"),
  startWritingBtn: document.querySelector("#startWritingBtn"),
  welcomeLine: document.querySelector("#welcomeLine"),
  editorTitle: document.querySelector("#editorTitle"),
  studentWritingGuide: document.querySelector("#studentWritingGuide"),
  logoutBtn: document.querySelector("#logoutBtn"),
  storyForm: document.querySelector("#storyForm"),
  storyTitle: document.querySelector("#storyTitle"),
  storyBody: document.querySelector("#storyBody"),
  storyFile: document.querySelector("#storyFile"),
  selectedFile: document.querySelector("#selectedFile"),
  saveBtn: document.querySelector("#saveBtn"),
  saveDraftBtn: document.querySelector("#saveDraftBtn"),
  newBtn: document.querySelector("#newBtn"),
  deleteStoryBtn: document.querySelector("#deleteStoryBtn"),
  myCuentosList: document.querySelector("#myCuentosList"),
  successCard: document.querySelector("#successCard"),
  viewSavedBtn: document.querySelector("#viewSavedBtn"),
  writeAnotherBtn: document.querySelector("#writeAnotherBtn"),
  refreshBtn: document.querySelector("#refreshBtn"),
  storiesList: document.querySelector("#storiesList"),
  storiesEyebrow: document.querySelector("#storiesEyebrow"),
  storiesTitle: document.querySelector("#storiesTitle"),
  storiesIntro: document.querySelector("#storiesIntro"),
  storyTemplate: document.querySelector("#storyTemplate"),
  storyDialog: document.querySelector("#storyDialog"),
  storyInfoDialog: document.querySelector("#storyInfoDialog"),
  closeStoryBtn: document.querySelector("#closeStoryBtn"),
  closeStoryInfoBtn: document.querySelector("#closeStoryInfoBtn"),
  storyInfoContent: document.querySelector("#storyInfoContent"),
  dialogStoryMeta: document.querySelector("#dialogStoryMeta"),
  dialogStoryTitle: document.querySelector("#dialogStoryTitle"),
  dialogStars: document.querySelector("#dialogStars"),
  dialogRatingSummary: document.querySelector("#dialogRatingSummary"),
  dialogStoryBody: document.querySelector("#dialogStoryBody"),
  dialogStoryFile: document.querySelector("#dialogStoryFile"),
  dialogShareBtn: document.querySelector("#dialogShareBtn"),
  dialogInfoBtn: document.querySelector("#dialogInfoBtn"),
  dialogFeedbackBtn: document.querySelector("#dialogFeedbackBtn"),
  dialogReportBtn: document.querySelector("#dialogReportBtn"),
  dialogGradeBtn: document.querySelector("#dialogGradeBtn"),
  dialogFeatureBtn: document.querySelector("#dialogFeatureBtn"),
  dialogDeleteBtn: document.querySelector("#dialogDeleteBtn"),
  dialogCommentsList: document.querySelector("#dialogCommentsList"),
  dialogCommentsCount: document.querySelector("#dialogCommentsCount"),
  dialogCommentForm: document.querySelector("#dialogCommentForm"),
  dialogCommentInput: document.querySelector("#dialogCommentInput"),
  nameDialog: document.querySelector("#nameDialog"),
  
  // Elementos de Login
  loginStepRole: document.querySelector("#loginStepRole"),
  selectEstudianteBtn: document.querySelector("#selectEstudianteBtn"),
  selectDocenteBtn: document.querySelector("#selectDocenteBtn"),
  
  loginFormEstudiante: document.querySelector("#loginFormEstudiante"),
  studentRutInput: document.querySelector("#studentRutInput"),
  studentCodeInput: document.querySelector("#studentCodeInput"),
  studentLoginError: document.querySelector("#studentLoginError"),
  backFromStudentBtn: document.querySelector("#backFromStudentBtn"),
  
  loginFormDocente: document.querySelector("#loginFormDocente"),
  docenteRutInput: document.querySelector("#docenteRutInput"),
  docenteCodeInput: document.querySelector("#docenteCodeInput"),
  docenteLoginError: document.querySelector("#docenteLoginError"),
  backFromDocenteBtn: document.querySelector("#backFromDocenteBtn"),
  
  // Elementos de importaciÃ³n Excel
  uploadExcelForm: document.getElementById("uploadExcelForm"),
  excelFile: document.getElementById("excelFile"),
  selectedExcelFile: document.getElementById("selectedExcelFile"),
  importBtn: document.getElementById("importBtn"),
  importSuccessMessage: document.getElementById("importSuccessMessage"),
  importValidationMessage: document.getElementById("importValidationMessage"),
  importPreviewPanel: document.getElementById("importPreviewPanel"),
  importPanel: document.getElementById("importPanel"),
  importPreviewSummary: document.getElementById("importPreviewSummary"),
  importPreviewBody: document.getElementById("importPreviewBody"),
  studentsTableBody: document.getElementById("studentsTableBody"),
  cursoNivel: document.getElementById("cursoNivel"),
  cursoLetra: document.getElementById("cursoLetra"),
  filterNivel: document.getElementById("filterNivel"),
  filterLetra: document.getElementById("filterLetra"),
  studentSearchInput: document.getElementById("studentSearchInput"),
  studentStatusFilter: document.getElementById("studentStatusFilter"),
  studentSortSelect: document.getElementById("studentSortSelect"),
  activeCourseLabel: document.getElementById("activeCourseLabel"),
  activeLevelLetter: document.getElementById("activeLevelLetter"),
  studentCountLabel: document.getElementById("studentCountLabel"),
  lastImportLabel: document.getElementById("lastImportLabel"),
  databaseStatusLabel: document.getElementById("databaseStatusLabel"),
  adminUserLabel: document.getElementById("adminUserLabel"),
  storyCourseFilter: document.getElementById("storyCourseFilter"),
  storyStudentFilter: document.getElementById("storyStudentFilter"),
  storyStatusFilter: document.getElementById("storyStatusFilter"),
  pendingOnlyFilter: document.getElementById("pendingOnlyFilter"),
  storySortFilter: document.getElementById("storySortFilter"),
  pendingReviewBtn: document.getElementById("pendingReviewBtn"),
  confirmDialog: document.getElementById("confirmDialog"),
  confirmDialogTitle: document.getElementById("confirmDialogTitle"),
  confirmDialogMessage: document.getElementById("confirmDialogMessage"),
  confirmDialogSecondary: document.getElementById("confirmDialogSecondary"),
  confirmReasonGroup: document.getElementById("confirmReasonGroup"),
  confirmReasonSelect: document.getElementById("confirmReasonSelect"),
  confirmReasonOtherWrap: document.getElementById("confirmReasonOtherWrap"),
  confirmReasonOther: document.getElementById("confirmReasonOther"),
  confirmPhraseGroup: document.getElementById("confirmPhraseGroup"),
  confirmPhraseExpected: document.getElementById("confirmPhraseExpected"),
  confirmPhraseInput: document.getElementById("confirmPhraseInput"),
  confirmCancelBtn: document.getElementById("confirmCancelBtn"),
  confirmAcceptBtn: document.getElementById("confirmAcceptBtn"),
  adminActionLogList: document.getElementById("adminActionLogList"),
  refreshAdminLogBtn: document.getElementById("refreshAdminLogBtn"),
  staffManagementPanel: document.getElementById("staffManagementPanel"),
  staffManagementForm: document.getElementById("staffManagementForm"),
  staffNameInput: document.getElementById("staffNameInput"),
  staffRutInput: document.getElementById("staffRutInput"),
  staffRoleSelect: document.getElementById("staffRoleSelect"),
  saveStaffUserBtn: document.getElementById("saveStaffUserBtn"),
  staffManagementMessage: document.getElementById("staffManagementMessage"),
  metricStudents: document.getElementById("metricStudents"),
  metricPublishedStories: document.getElementById("metricPublishedStories"),
  metricPendingStories: document.getElementById("metricPendingStories"),
  metricParticipation: document.getElementById("metricParticipation"),
  recentStoriesList: document.getElementById("recentStoriesList"),
  inactiveStudentsList: document.getElementById("inactiveStudentsList"),
  quickPendingBtn: document.getElementById("quickPendingBtn"),
  quickLibraryBtn: document.getElementById("quickLibraryBtn"),
  quickImportBtn: document.getElementById("quickImportBtn"),
  dashboardDetailPanel: document.getElementById("dashboardDetailPanel"),
  adminCoursesPage: document.getElementById("adminCoursesPage"),
  adminChallengesPage: document.getElementById("adminChallengesPage"),
  adminImportsPage: document.getElementById("adminImportsPage"),
  adminTeamPage: document.getElementById("adminTeamPage"),
  adminAuditPage: document.getElementById("adminAuditPage"),
  adminSettingsPage: document.getElementById("adminSettingsPage"),
  adminCoursesGrid: document.getElementById("adminCoursesGrid"),
  adminImportMount: document.getElementById("adminImportMount"),
  adminTeamMount: document.getElementById("adminTeamMount"),
  adminAuditMount: document.getElementById("adminAuditMount"),
  settingsDangerMount: document.getElementById("settingsDangerMount"),
  settingsThemePink: document.getElementById("settingsThemePink"),
  settingsThemeBlue: document.getElementById("settingsThemeBlue"),
  settingsFirebaseStatus: document.getElementById("settingsFirebaseStatus"),
  settingsDriveStatus: document.getElementById("settingsDriveStatus"),
  challengeForm: document.getElementById("challengeForm"),
  challengeTitleInput: document.getElementById("challengeTitleInput"),
  challengeDescriptionInput: document.getElementById("challengeDescriptionInput"),
  challengeTypeInput: document.getElementById("challengeTypeInput"),
  challengeTargetInput: document.getElementById("challengeTargetInput"),
  challengeKeywordInput: document.getElementById("challengeKeywordInput"),
  challengeRewardTitleInput: document.getElementById("challengeRewardTitleInput"),
  challengeCharacterInput: document.getElementById("challengeCharacterInput"),
  challengePlaceInput: document.getElementById("challengePlaceInput"),
  challengeObjectInput: document.getElementById("challengeObjectInput"),
  challengeConditionInput: document.getElementById("challengeConditionInput"),
  challengeCoursesInput: document.getElementById("challengeCoursesInput"),
  challengeStartInput: document.getElementById("challengeStartInput"),
  challengeEndInput: document.getElementById("challengeEndInput"),
  challengeStatusInput: document.getElementById("challengeStatusInput"),
  challengesList: document.getElementById("challengesList"),
  titleRuleForm: document.getElementById("titleRuleForm"),
  titleRequiredInput: document.getElementById("titleRequiredInput"),
  titleNameInput: document.getElementById("titleNameInput"),
  titleStatusInput: document.getElementById("titleStatusInput"),
  titleRulesList: document.getElementById("titleRulesList"),
  metricActiveChallenges: document.getElementById("metricActiveChallenges"),
  metricActiveTitles: document.getElementById("metricActiveTitles"),
  metricTopChallenge: document.getElementById("metricTopChallenge"),
  studentAchievementProfile: document.getElementById("studentAchievementProfile"),
  studentAchievementContent: document.getElementById("studentAchievementContent"),
  clubStoreBalance: document.getElementById("clubStoreBalance"),
  clubStoreContent: document.getElementById("clubStoreContent"),
  clubStoreSubtitle: document.getElementById("clubStoreSubtitle"),
  storePreviewDialog: document.getElementById("storePreviewDialog"),
  storePreviewTitle: document.getElementById("storePreviewTitle"),
  storePreviewContent: document.getElementById("storePreviewContent"),
  closeStorePreviewBtn: document.getElementById("closeStorePreviewBtn"),
  
  themePink: document.getElementById("themePink"),
  themeBlue: document.getElementById("themeBlue"),
  themeCooldown: document.getElementById("themeCooldown"),
};

boot();

async function boot() {
  bindEvents();
  setupStudentProfileOrder();
  const spellCheckBtn = document.getElementById("spellCheckBtn");
  if (spellCheckBtn) spellCheckBtn.textContent = "\u{1F50D} Revisar ortograf\u00EDa";
  await initFirebase();
  
  if (typeof initTheme === 'function') initTheme();
  
  // Verificar sesión existente en sessionStorage (se borra al cerrar el navegador)
  const savedRole = sessionStorage.getItem("story_user_role");
  const savedName = sessionStorage.getItem("story_user_name");
  const savedRut = sessionStorage.getItem("story_user_rut");
  const savedEmail = sessionStorage.getItem("story_user_email");
  const savedCourse = sessionStorage.getItem("story_user_course");
  
  if (savedRole && savedName) {
    state.role = savedRole;
    state.name = savedName;
    state.rut = savedRut || "";
    state.email = savedEmail || "";
    state.course = savedCourse || "";
    applyUserSession();
  } else {
    showLoginDialog();
  }
  
  await loadStories();
  listenForStories();
  startPresence();
  showView(location.hash.replace("#", "") || "crear");
}

function setupStudentProfileOrder() {
  const profile = document.getElementById("studentAchievementProfile");
  const stories = document.querySelector("#miscuentos .stories-section");
  if (profile && stories && profile.previousElementSibling !== stories) {
    stories.insertAdjacentElement("afterend", profile);
  }
}

function bindEvents() {
  els.createTab.addEventListener("click", event => {
    event.preventDefault();
    showView(hasStaffPermissions() ? "docente" : "crear");
  });
  els.writingTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("escritura");
  });
  els.savedTab.addEventListener("click", event => {
    event.preventDefault();
    if (hasAdminPermissions() && els.storyStatusFilter) els.storyStatusFilter.value = "all";
    showView(hasAdminPermissions() ? "cuentos" : "guardados");
  });
  els.myCuentosTab.addEventListener("click", event => {
    event.preventDefault();
    showView("miscuentos");
    renderMyCuentos();
  });
  els.storeTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("tienda");
  });
  els.docenteTab.addEventListener("click", event => {
    event.preventDefault();
    showView("docente");
  });
  els.reviewTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("revision");
  });
  els.studentsTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("estudiantes");
  });
  els.coursesTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("cursos");
  });
  els.challengesTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("desafios");
  });
  els.teamTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("equipo");
  });
  els.settingsTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("configuracion");
  });
  els.historyTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("historial");
  });
  els.importTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("importar");
  });
  els.startWritingBtn?.addEventListener("click", () => {
    showView("escritura");
    setTimeout(() => els.storyTitle.focus(), 120);
  });
  
  // Login y Roles
  if (els.dialogFeedbackBtn) {
    els.dialogFeedbackBtn.addEventListener("click", () => {
      console.log('Feedback button clicked');
      const story = getSelectedDialogStory();
      if (story) openFeedbackDialog(story);
    });
  }
  if (els.dialogParagraphCommentBtn) {
    els.dialogParagraphCommentBtn.addEventListener("click", () => {
      console.log('Paragraph comment button clicked');
      const story = getSelectedDialogStory();
      if (story) openParagraphCommentDialog(story);
    });
  }
  els.selectEstudianteBtn.addEventListener("click", () => {
    els.loginStepRole.hidden = true;
    els.loginFormEstudiante.hidden = false;
    setTimeout(() => els.studentRutInput.focus(), 50);
  });
  els.selectDocenteBtn.addEventListener("click", () => {
    els.loginStepRole.hidden = true;
    els.loginFormDocente.hidden = false;
    setTimeout(() => els.docenteRutInput.focus(), 50);
  });
  els.backFromStudentBtn.addEventListener("click", () => {
    els.loginFormEstudiante.hidden = true;
    els.loginStepRole.hidden = false;
  });
  els.backFromDocenteBtn.addEventListener("click", () => {
    els.loginFormDocente.hidden = true;
    els.loginStepRole.hidden = false;
  });
  
  els.loginFormEstudiante.addEventListener("submit", handleStudentLogin);
  els.loginFormDocente.addEventListener("submit", handleDocenteLogin);
  els.logoutBtn.addEventListener("click", handleLogout);
  
  els.storyFile.addEventListener("change", handleFileChange);
  els.storyTitle.addEventListener("input", updateEditorDangerState);
  els.storyForm.addEventListener("submit", saveStory);
  els.newBtn.addEventListener("click", () => {
    clearForm();
    hideSuccessCard();
  });
  els.viewSavedBtn.addEventListener("click", () => showView("guardados"));
  els.writeAnotherBtn.addEventListener("click", () => {
    hideSuccessCard();
    els.storyTitle.focus();
  });
  els.closeStoryBtn.addEventListener("click", () => els.storyDialog.close());
  els.closeStoryInfoBtn?.addEventListener("click", () => els.storyInfoDialog.close());
  els.closeStorePreviewBtn?.addEventListener("click", () => els.storePreviewDialog?.close());
  els.dialogCommentForm.addEventListener("submit", event => {
    event.preventDefault();
    const story = getSelectedDialogStory();
    if (story) addComment(story, els.dialogCommentInput.value);
  });
  els.refreshBtn.addEventListener("click", loadStories);
  [els.storyCourseFilter, els.storyStudentFilter, els.storyStatusFilter, els.pendingOnlyFilter, els.storySortFilter]
    .filter(Boolean)
    .forEach(control => control.addEventListener("input", renderStories));
  if (els.pendingReviewBtn) {
    els.pendingReviewBtn.addEventListener("click", () => {
      els.pendingOnlyFilter.checked = true;
      els.storyStatusFilter.value = "pending_review";
      renderStories();
    });
  }
  if (els.confirmReasonSelect) {
    els.confirmReasonSelect.addEventListener("change", () => {
      const showOther = els.confirmReasonSelect.value === "Otro motivo";
      els.confirmReasonOtherWrap.hidden = !showOther;
      if (!showOther) els.confirmReasonOther.value = "";
      updateConfirmAcceptState();
    });
  }
  els.confirmReasonOther?.addEventListener("input", updateConfirmAcceptState);
  if (els.confirmPhraseInput) {
    els.confirmPhraseInput.addEventListener("input", updateConfirmAcceptState);
  }
  if (els.refreshAdminLogBtn) {
    els.refreshAdminLogBtn.addEventListener("click", loadAdminActionLog);
  }
  els.staffManagementForm?.addEventListener("submit", handleStaffManagementSubmit);
  els.challengeForm?.addEventListener("submit", handleChallengeSubmit);
  els.challengeTypeInput?.addEventListener("change", updateChallengeAutomationFields);
  updateChallengeAutomationFields();
  els.titleRuleForm?.addEventListener("submit", handleTitleRuleSubmit);
  els.settingsThemePink?.addEventListener("click", () => switchTheme("pink"));
  els.settingsThemeBlue?.addEventListener("click", () => switchTheme("blue"));
  els.quickPendingBtn?.addEventListener("click", () => {
    showView("guardados");
    if (els.storyStatusFilter) els.storyStatusFilter.value = "pending_review";
    if (els.pendingOnlyFilter) els.pendingOnlyFilter.checked = true;
    renderStories();
  });
  els.quickLibraryBtn?.addEventListener("click", () => showView("guardados"));
  els.quickImportBtn?.addEventListener("click", openStudentImportPanel);
  document.querySelectorAll("[data-mode-action='new-story']").forEach(button => {
    button.addEventListener("click", () => {
      showView("crear");
      clearForm();
      document.querySelector("#editor").scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => els.storyTitle.focus(), 250);
    });
  });
  document.querySelectorAll("[data-mode-action='oracle']").forEach(button => {
    button.addEventListener("click", () => openOracleBtn?.click());
  });
  document.querySelectorAll("[data-mode-action='import-course'], [data-mode-action='import-students']").forEach(button => {
    button.addEventListener("click", openStudentImportPanel);
  });
  setupDashboardCards();
  setupAdminPageMounts();
  
  // Eventos de Panel Docente (Excel)
  els.excelFile.addEventListener("change", handleExcelFileChange);
  els.uploadExcelForm.addEventListener("submit", handleExcelUploadSubmit);
  els.filterNivel.addEventListener("change", renderStudentsTable);
  els.filterLetra.addEventListener("change", renderStudentsTable);
  els.studentSearchInput?.addEventListener("input", renderStudentsTable);
  els.studentStatusFilter?.addEventListener("change", renderStudentsTable);
  els.studentSortSelect?.addEventListener("change", renderStudentsTable);
  els.cursoNivel.addEventListener("change", handleCourseSelectionChange);
  els.cursoLetra.addEventListener("change", handleCourseSelectionChange);
  
  // Eventos para mostrar/ocultar contraseÃ±a
  document.querySelectorAll('.toggle-password-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const input = this.previousElementSibling;
      if (input.type === 'password') {
        input.type = 'text';
        this.textContent = 'ðŸ™ˆ';
      } else {
        input.type = 'password';
        this.textContent = 'ðŸ‘ï¸';
      }
    });
  });

  window.addEventListener("hashchange", () => showView(location.hash.replace("#", "") || "crear"));
}

function showView(view) {
  const route = resolveRoute(view);
  const target = route.view;
  const shouldScrollToEditor = route.scrollToEditor;
  
  els.createView.hidden = target !== "crear";
  els.feedView.hidden = target !== "guardados";
  els.myCuentosView.hidden = target !== "miscuentos";
  if (els.storeView) els.storeView.hidden = target !== "tienda";
  els.docenteView.hidden = target !== "docente";
  els.createView.classList.toggle("is-writing-view", target === "crear" && shouldScrollToEditor);
  
  let activeView;
  if (target === "crear") activeView = els.createView;
  else if (target === "guardados") activeView = els.feedView;
  else if (target === "miscuentos") activeView = els.myCuentosView;
  else if (target === "tienda") activeView = els.storeView;
  else activeView = els.docenteView;
  
  restartAnimation(activeView, "view-entering");
  els.createTab.classList.toggle("active", (target === "crear" && !shouldScrollToEditor) || (hasStaffPermissions() && route.route === "docente"));
  els.writingTab?.classList.toggle("active", target === "crear" && shouldScrollToEditor);
  els.savedTab.classList.toggle("active", target === "guardados");
  els.myCuentosTab.classList.toggle("active", target === "miscuentos");
  els.storeTab?.classList.toggle("active", target === "tienda");
  els.docenteTab.classList.toggle("active", target === "docente");
  els.reviewTab?.classList.toggle("active", route.route === "revision");
  els.studentsTab?.classList.toggle("active", route.route === "estudiantes");
  els.coursesTab?.classList.toggle("active", route.route === "cursos");
  els.challengesTab?.classList.toggle("active", route.route === "desafios");
  els.teamTab?.classList.toggle("active", route.route === "equipo");
  els.settingsTab?.classList.toggle("active", route.route === "configuracion");
  els.historyTab?.classList.toggle("active", route.route === "historial");
  els.importTab?.classList.toggle("active", route.route === "importar");
  updateRoleVisibility();
  updateAdminPageVisibility(route.route);
  
  const nextHash = `#${route.route}`;
  if (location.hash !== nextHash) history.pushState(null, "", nextHash);
  if (shouldScrollToEditor) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (route.focusSelector) {
    document.querySelector(route.focusSelector)?.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (target === "miscuentos") renderMyCuentos();
  if (target === "tienda") renderClubStore();
}

function setupAdminPageMounts() {
  const importPanel = document.getElementById("importPanel");
  const teamPanel = document.getElementById("staffManagementPanel");
  const auditPanel = document.getElementById("historyPanel");
  const dangerPanel = document.querySelector(".admin-danger-zone");
  if (importPanel && els.adminImportMount && importPanel.parentElement !== els.adminImportMount) {
    els.adminImportMount.append(importPanel);
  }
  if (teamPanel && els.adminTeamMount && teamPanel.parentElement !== els.adminTeamMount) {
    els.adminTeamMount.append(teamPanel);
  }
  if (auditPanel && els.adminAuditMount && auditPanel.parentElement !== els.adminAuditMount) {
    els.adminAuditMount.append(auditPanel);
  }
  if (dangerPanel && els.settingsDangerMount && dangerPanel.parentElement !== els.settingsDangerMount) {
    els.settingsDangerMount.append(dangerPanel);
  }
}

function updateAdminPageVisibility(route = "docente") {
  const isAdmin = hasAdminPermissions();
  const adminSections = {
    cursos: els.adminCoursesPage,
    desafios: els.adminChallengesPage,
    importar: els.adminImportsPage,
    equipo: els.adminTeamPage,
    historial: els.adminAuditPage,
    configuracion: els.adminSettingsPage
  };
  Object.values(adminSections).forEach(section => {
    if (section) section.hidden = true;
  });
  document.querySelector(".teacher-analytics-panel")?.toggleAttribute("hidden", isAdmin && route !== "docente");
  document.querySelector(".course-summary-bar")?.toggleAttribute("hidden", isAdmin && route !== "docente");
  document.querySelector(".docente-panels")?.toggleAttribute("hidden", isAdmin && route !== "estudiantes");
  if (!isAdmin) return;
  const activeSection = adminSections[route];
  if (activeSection) activeSection.hidden = false;
  if (route === "cursos") renderAdminCourses();
  if (route === "desafios") renderChallengesAdmin();
  if (route === "configuracion") updateSettingsStatus();
}

function ensureAdminStoryFilterDefaults() {
  if (!hasAdminPermissions()) return;
  if (els.pendingOnlyFilter) els.pendingOnlyFilter.checked = false;
  if (els.storyStatusFilter && els.storyStatusFilter.value === "pending_review") {
    els.storyStatusFilter.value = "all";
  }
}

function getCanonicalRole(role = state.role) {
  const value = String(role || "").toLowerCase();
  if (["student", "estudiante", "alumno"].includes(value)) return "student";
  if (["admin", "administrator", "administrador", "teacher_admin", "docente_admin"].includes(value)) return "admin";
  if (["teacher", "docente", "profesor"].includes(value)) return "teacher";
  return "";
}

function isStudentRole() {
  return getCanonicalRole() === "student";
}

function hasStaffPermissions() {
  return ["teacher", "admin"].includes(getCanonicalRole());
}

function hasAdminPermissions() {
  return getCanonicalRole() === "admin";
}

function getFixedRoleTitle(role = state.role) {
  return getCanonicalRole(role) === "admin" ? "Administrador" : "";
}

function getFixedAuthorRoleTitle(role) {
  return role ? getFixedRoleTitle(role) : "";
}

function canImportStudents() {
  return hasStaffPermissions();
}

function openStudentImportPanel() {
  if (!canImportStudents()) return;
  showView("importar");
  window.setTimeout(() => {
    els.importPanel?.scrollIntoView({ behavior: "smooth", block: "start" });
    els.cursoNivel?.focus({ preventScroll: true });
  }, 80);
}

function canRunCriticalAdminActions() {
  return hasAdminPermissions();
}

function resolveRoute(rawView = "") {
  const requested = String(rawView || "").replace(/^#/, "") || (hasStaffPermissions() ? "docente" : "crear");
  const routeMap = {
    "student/home": "crear",
    "student/write": "escritura",
    "student/library": "guardados",
    "student/my-stories": "miscuentos",
    "student/store": "tienda",
    "teacher/dashboard": "docente",
    "teacher/writing": "escritura",
    "teacher/library": "guardados",
    "teacher/review": "revision",
    "teacher/students": "estudiantes",
    "teacher/history": "historial",
    "admin/dashboard": "docente",
    "admin/courses": "cursos",
    "admin/students": "estudiantes",
    "admin/stories": "cuentos",
    "admin/store": "tienda",
    "admin/challenges": "desafios",
    "admin/import": "importar",
    "admin/team": "equipo",
    "admin/history": "historial",
    "admin/audit": "historial",
    "admin/settings": "configuracion"
  };
  const view = routeMap[requested] || requested;
  const staffRoutes = ["docente", "revision", "estudiantes", "historial", "importar", "cursos", "cuentos", "desafios", "equipo", "configuracion"];
  const studentRoutes = ["crear", "escritura", "guardados", "miscuentos", "tienda"];

  if (!state.name) {
    return { route: "crear", view: "crear", scrollToEditor: false };
  }
  if (staffRoutes.includes(view) && !hasStaffPermissions()) {
    return { route: "crear", view: "crear", scrollToEditor: false };
  }
  if (hasAdminPermissions() && view === "revision") {
    return { route: "cuentos", view: "guardados", scrollToEditor: false };
  }
  if (hasAdminPermissions() && ["crear", "escritura"].includes(view)) {
    return { route: "docente", view: "docente", scrollToEditor: false };
  }
  if (hasStaffPermissions() && view === "miscuentos") {
    return { route: "docente", view: "docente", scrollToEditor: false };
  }
  if (!staffRoutes.includes(view) && !studentRoutes.includes(view)) {
    return hasStaffPermissions()
      ? { route: "docente", view: "docente", scrollToEditor: false }
      : { route: "crear", view: "crear", scrollToEditor: false };
  }
  const staffFocus = {
    revision: ".library-filters",
    estudiantes: ".students-list-card",
    historial: "#historyPanel",
    importar: "#importPanel",
    cursos: "#adminCoursesPage",
    desafios: "#adminChallengesPage",
    equipo: "#staffManagementPanel",
    configuracion: "#adminSettingsPage"
  };
  if (view === "revision") {
    if (els.storyStatusFilter) els.storyStatusFilter.value = "pending_review";
    if (els.pendingOnlyFilter) els.pendingOnlyFilter.checked = true;
    renderStories();
    return { route: "revision", view: "guardados", scrollToEditor: false, focusSelector: ".library-filters" };
  }
  if (view === "cuentos") {
    ensureAdminStoryFilterDefaults();
    return { route: "cuentos", view: "guardados", scrollToEditor: false };
  }
  if (view === "tienda") return { route: "tienda", view: "tienda", scrollToEditor: false, focusSelector: "#tienda" };
  if (["estudiantes", "historial", "importar", "cursos", "desafios", "equipo", "configuracion"].includes(view)) {
    return { route: view, view: "docente", scrollToEditor: false, focusSelector: staffFocus[view] };
  }
  if (view === "escritura") return { route: "escritura", view: "crear", scrollToEditor: true };
  return { route: view, view, scrollToEditor: false };
}

function updateRoleVisibility() {
  const isStaff = hasStaffPermissions();
  const isAdmin = hasAdminPermissions();
  document.body.classList.toggle("role-student", isStudentRole());
  document.body.classList.toggle("role-staff", isStaff);
  document.body.classList.toggle("role-admin", isAdmin);
  document.querySelectorAll(".teacher-mode-header, .library-filters").forEach(element => {
    element.hidden = !isStaff;
  });
  document.querySelectorAll(".admin-danger-zone").forEach(element => {
    element.hidden = !isAdmin;
  });
  document.querySelectorAll("[data-staff-role-label]").forEach(element => {
    element.textContent = isAdmin ? "Administrador" : "Docente";
  });
  if (els.importPanel) els.importPanel.hidden = !canImportStudents();
  if (els.quickImportBtn) els.quickImportBtn.hidden = !canImportStudents();
  if (els.staffManagementPanel) els.staffManagementPanel.hidden = !isAdmin;
  if (els.pendingReviewBtn) els.pendingReviewBtn.hidden = !isStaff || isAdmin;
  if (els.pendingOnlyFilter?.closest("label")) els.pendingOnlyFilter.closest("label").hidden = isAdmin;
  const pendingOption = els.storyStatusFilter?.querySelector('option[value="pending_review"]');
  if (pendingOption) pendingOption.hidden = isAdmin;
  if (isAdmin && els.storyStatusFilter?.value === "pending_review") els.storyStatusFilter.value = "all";
  document.querySelectorAll(".danger-zone-inline").forEach(element => {
    element.hidden = !isAdmin;
  });
  updateNavigationForRole();
  updateRoleMicrocopy(isStaff);
  updateEditorDangerState();
}

function updateNavigationForRole() {
  const isStaff = hasStaffPermissions();
  const isAdmin = hasAdminPermissions();
  els.createTab.hidden = false;
  els.writingTab.hidden = false;
  els.savedTab.hidden = false;
  if (isStaff) {
    els.createTab.querySelector("span").textContent = isAdmin ? "Panel Admin" : "Panel Docente";
    els.createTab.href = "#docente";
    els.writingTab.querySelector("span").textContent = "Taller de escritura";
    els.savedTab.querySelector("span").textContent = isAdmin ? "Cuentos" : "Biblioteca";
    els.docenteTab.hidden = true;
    els.myCuentosTab.hidden = true;
    if (els.storeTab) {
      els.storeTab.hidden = false;
      els.storeTab.querySelector("span").textContent = "Tienda";
    }
    
    els.studentsTab.hidden = false;
    els.historyTab.hidden = false;
    els.historyTab.querySelector("span").textContent = isAdmin ? "Auditoría" : "Actividad";
    els.importTab.hidden = !isAdmin;
    els.importTab.querySelector("span").textContent = "Importaciones";
    els.coursesTab.hidden = !isAdmin;
    els.challengesTab.hidden = !isAdmin;
    els.teamTab.hidden = !isAdmin;
    els.settingsTab.hidden = !isAdmin;
    els.createTab.querySelector("span").textContent = isAdmin ? "Dashboard" : "Panel Docente";
    els.writingTab.hidden = isAdmin;
  } else {
    els.createTab.querySelector("span").textContent = "Inicio";
    els.createTab.href = "#crear";
    els.writingTab.querySelector("span").textContent = "Escritura";
    els.savedTab.querySelector("span").textContent = "Biblioteca";
    els.myCuentosTab.hidden = !state.name;
    if (els.storeTab) {
      els.storeTab.hidden = !state.name;
      els.storeTab.querySelector("span").textContent = "Tienda";
    }
    els.docenteTab.hidden = true;
    
    els.studentsTab.hidden = true;
    els.coursesTab.hidden = true;
    els.challengesTab.hidden = true;
    els.teamTab.hidden = true;
    els.settingsTab.hidden = true;
    els.historyTab.hidden = true;
    els.importTab.hidden = true;
    els.writingTab.hidden = false;
  }
}

function updateRoleMicrocopy(isStaff = hasStaffPermissions()) {
  const isAdmin = hasAdminPermissions();
  if (els.editorTitle) {
    els.editorTitle.textContent = isStaff ? "Mesa de escritura pedagÃ³gica" : "Mi mesa de escritura";
  }
  if (els.studentWritingGuide) {
    els.studentWritingGuide.hidden = isStaff;
  }
  if (els.storiesEyebrow) {
    els.storiesEyebrow.textContent = isAdmin ? "AdministraciÃ³n de cuentos publicados" : (isStaff ? "Biblioteca escolar con herramientas docentes" : "Biblioteca de cuentos del curso");
  }
  if (els.storiesTitle) {
    els.storiesTitle.textContent = isAdmin ? "Cuentos publicados" : (isStaff ? "Biblioteca de cuentos del curso" : "Biblioteca de cuentos");
  }
  if (els.storiesIntro) {
    els.storiesIntro.hidden = isStaff;
    els.storiesIntro.textContent = isStaff ? "" : "Lee cuentos publicados, vota tus favoritos y comenta con respeto.";
  }
}

function updateEditorDangerState() {
  if (!els.deleteStoryBtn) return;
  const title = els.storyTitle?.value.trim() || "";
  els.deleteStoryBtn.disabled = !hasAdminPermissions() || !title;
}

async function initFirebase() {
  try {
    const configModule = await import("./firebase-config.js?v=5");
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js");
    const firestore = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js");
    const authModule = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js");
    const app = initializeApp(configModule.firebaseConfig);
    const auth = authModule.getAuth(app);
    await authModule.setPersistence(auth, authModule.browserSessionPersistence);
    state.firebase = { app, firestore, auth, authModule };
    state.driveFolderUrl = configModule.driveFolderUrl || "";
    state.driveUploadEndpoint = configModule.driveUploadEndpoint || "";
    
    // Asignar las llaves de acceso
    state.studentAccessKey = configModule.studentAccessKey || "123456";
    state.docenteAccessKey = configModule.docenteAccessKey || "docentes123";
    
    els.syncStatus.textContent = "";
    els.syncStatus.classList.add("cloud");
    els.syncStatus.classList.remove("offline");
    els.syncStatus.setAttribute("aria-label", "Firebase conectado");
    els.syncStatus.title = "Firebase conectado";
  } catch (error) {
    state.firebase = null;
    state.driveFolderUrl = "";
    state.driveUploadEndpoint = "";
    state.studentAccessKey = "123456";
    state.docenteAccessKey = "docentes123";
    els.syncStatus.textContent = "";
    els.syncStatus.classList.remove("cloud");
    els.syncStatus.classList.add("offline");
    els.syncStatus.setAttribute("aria-label", "Firebase no conectado");
    els.syncStatus.title = "Firebase no conectado";
    console.info("Firebase no configurado. Usando localStorage.", error);
  }
}

function showLoginDialog() {
  els.studentRutInput.value = "";
  els.studentCodeInput.value = "";
  els.studentLoginError.hidden = true;
  els.docenteRutInput.value = "";
  els.docenteCodeInput.value = "";
  els.docenteLoginError.hidden = true;
  
  els.loginStepRole.hidden = false;
  els.loginFormEstudiante.hidden = true;
  els.loginFormDocente.hidden = true;
  
  els.nameDialog.showModal();
}

function normalizeRut(rutStr) {
  const part = rutStr.split("@")[0];
  let cleaned = part.replace(/[^0-9kK]/g, "");
  if (cleaned.length < 2) return null;
  const dv = cleaned.slice(-1).toLowerCase();
  const num = cleaned.slice(0, -1);
  return `${num}-${dv}`;
}

async function handleStudentLogin(event) {
  event.preventDefault();
  const rut = els.studentRutInput.value.trim();
  const code = els.studentCodeInput.value.trim();
  els.studentLoginError.hidden = true;
  
  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<span class="spinning-hourglass">â³</span> Iniciando sesión...';
  submitBtn.disabled = true;
  
  let timeoutId = setTimeout(() => {
    els.studentLoginError.textContent = "Se ha producido un error con el servidor. Tiempo de espera agotado.";
    els.studentLoginError.hidden = false;
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }, 10000);

  if (code !== state.studentAccessKey) {
    clearTimeout(timeoutId);
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
    els.studentLoginError.textContent = "Clave estudiantil incorrecta.";
    els.studentLoginError.hidden = false;
    return;
  }
  
  const normalizedRut = normalizeRut(rut);
  if (!normalizedRut) {
    els.studentLoginError.textContent = "RUT invÃ¡lido. Ejemplo de formato: 20007580-3 o 20.007.580-3.";
    els.studentLoginError.hidden = false;
    return;
  }
  
  const email = `${normalizedRut}@cuentos.cl`;
  
  if (state.firebase) {
    try {
      const { firestore, auth, authModule } = state.firebase;
      const db = firestore.getFirestore();
      const userDocRef = firestore.doc(db, "users", email);
      
      try {
        await authModule.signInWithEmailAndPassword(auth, email, code);
      } catch (authError) {
        if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential') {
          // Si el usuario no existe en Auth, verificamos Firestore
          const userDoc = await firestore.getDoc(userDocRef);
          if (userDoc.exists() && getCanonicalRole(userDoc.data().role) === "student" && userDoc.data().active !== false && !userDoc.data().disabled) {
            try {
              await authModule.createUserWithEmailAndPassword(auth, email, code);
            } catch (createError) {
              console.error("Error creando estudiante en Auth", createError);
              throw createError;
            }
          } else {
            els.studentLoginError.textContent = "Tu RUT no estÃ¡ registrado en el curso. Solicita a tu docente que te agregue.";
            els.studentLoginError.hidden = false;
            return;
          }
        } else {
          throw authError;
        }
      }
      
      const userDoc = await firestore.getDoc(userDocRef);
      if (userDoc.exists() && getCanonicalRole(userDoc.data().role) === "student" && userDoc.data().active !== false && !userDoc.data().disabled) {
        const userData = userDoc.data();
        state.name = userData.name;
        state.role = userData.role || "student";
        state.rut = normalizedRut;
        state.email = email;
        state.course = userData.course || userData.curso || "";
        
        persistSession();
        applyUserSession();
        els.nameDialog.close();
      } else {
        els.studentLoginError.textContent = "Tu RUT no estÃ¡ registrado en el curso. Solicita a tu docente que te agregue.";
        els.studentLoginError.hidden = false;
      }
    } catch (error) {
      console.error(error);
      clearTimeout(timeoutId);
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
      els.studentLoginError.textContent = `Error: ${error.message || "Revisa tus credenciales."}`;
      els.studentLoginError.hidden = false;
      alert(`Firebase dice: ${error.message}`);
    }
  } else {
    // Fallback local
    state.name = `Estudiante Local (${normalizedRut})`;
    state.role = "student";
    state.rut = normalizedRut;
    state.email = email;
    state.course = "";
    
    persistSession();
    applyUserSession();
    els.nameDialog.close();
  }
  
  clearTimeout(timeoutId);
  submitBtn.innerHTML = originalText;
  submitBtn.disabled = false;
}

async function handleDocenteLogin(event) {
  event.preventDefault();
  const rawInput = els.docenteRutInput.value.trim().toLowerCase();
  const code = els.docenteCodeInput.value.trim();
  els.docenteLoginError.hidden = true;
  
  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<span class="spinning-hourglass">â³</span> Iniciando sesión...';
  submitBtn.disabled = true;
  
  // Timeout de 10 segundos
  let timeoutId = setTimeout(() => {
    els.docenteLoginError.textContent = "Se ha producido un error con el servidor. Tiempo de espera agotado.";
    els.docenteLoginError.hidden = false;
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }, 10000);
  
  if (code !== state.docenteAccessKey) {
    clearTimeout(timeoutId);
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
    els.docenteLoginError.textContent = "Clave Docente incorrecta.";
    els.docenteLoginError.hidden = false;
    return;
  }
  
  if (!rawInput.endsWith("@docentes.cl")) {
    clearTimeout(timeoutId);
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
    els.docenteLoginError.textContent = "Para ingresar como administrador, debes usar un correo que termine en @docentes.cl";
    els.docenteLoginError.hidden = false;
    return;
  }
  
  const normalizedRut = normalizeRut(rawInput);
  if (!normalizedRut) {
    els.docenteLoginError.textContent = "El formato del RUT en el correo es invÃ¡lido.";
    els.docenteLoginError.hidden = false;
    return;
  }
  
  const email = `${normalizedRut}@docentes.cl`;
  
  // AsignaciÃ³n automÃ¡tica del rol Docente (Admin)
  state.name = "Docente";
  state.role = "teacher";
  state.rut = normalizedRut;
  state.email = email;
  state.course = "";
  
  if (state.firebase) {
    try {
      const { firestore, auth, authModule } = state.firebase;
      const db = firestore.getFirestore();
      const userDocRef = firestore.doc(db, "users", email);
      
      try {
        await authModule.signInWithEmailAndPassword(auth, email, code);
      } catch (authError) {
        if (authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential') {
          // Si el docente no existe en Auth, lo creamos automÃ¡ticamente ya que cumple la regla de dominio
          try {
            await authModule.createUserWithEmailAndPassword(auth, email, code);
          } catch (createError) {
            console.error("Error creando docente en Auth", createError);
            throw createError;
          }
        } else {
          throw authError;
        }
      }
      
      const userDoc = await firestore.getDoc(userDocRef);
      if (userDoc.exists() && userDoc.data().name) {
        const userData = userDoc.data();
        state.name = userData.name;
        state.role = getCanonicalRole(userData.role) || "teacher";
      } else {
        // Registrar al docente automÃ¡ticamente en la base de datos
        await firestore.setDoc(userDocRef, {
          name: state.name,
          rut: state.rut,
          role: "teacher",
          email: state.email,
          active: true,
          createdAt: firestore.serverTimestamp()
        }, { merge: true });
      }
    } catch (error) {
      console.error("Error al registrar docente en firebase auth/db", error);
      clearTimeout(timeoutId);
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
      els.docenteLoginError.textContent = `Error: ${error.message || "Revisa tus credenciales."}`;
      els.docenteLoginError.hidden = false;
      alert(`Firebase dice: ${error.message}`);
      return;
    }
  }
  
  clearTimeout(timeoutId);
  submitBtn.innerHTML = originalText;
  submitBtn.disabled = false;
  persistSession();
  applyUserSession();
  els.nameDialog.close();
}

function handleLogout() {
  els.logoutBtn.hidden = true;
  if (typeof state.unsubscribeStories === "function") state.unsubscribeStories();
  if (typeof state.unsubscribePresence === "function") state.unsubscribePresence();
  if (state.presenceTimer) clearInterval(state.presenceTimer);
  sessionStorage.removeItem("story_user_role");
  sessionStorage.removeItem("story_user_name");
  sessionStorage.removeItem("story_user_rut");
  sessionStorage.removeItem("story_user_email");
  sessionStorage.removeItem("story_user_course");
  
  state.role = "";
  state.name = "";
  state.rut = "";
  state.email = "";
  state.course = "";
  state.studentStats = null;
  state.teacherStorePreview = null;
  state.unsubscribeStories = null;
  state.unsubscribePresence = null;
  state.presenceTimer = null;
  state.drafts = [];
  
  clearForm();
  applyWritingDeskTheme(getEmptyStudentStats());
  
  els.docenteTab.setAttribute("hidden", "true");
  els.storyDialog.close();
  showView("crear");
  showLoginDialog();
}

function persistSession() {
  sessionStorage.setItem("story_user_role", state.role);
  sessionStorage.setItem("story_user_name", state.name);
  sessionStorage.setItem("story_user_rut", state.rut);
  sessionStorage.setItem("story_user_email", state.email);
  sessionStorage.setItem("story_user_course", state.course || "");
}

function applyUserSession() {
  els.logoutBtn.hidden = false;
  state.teacherStorePreview = null;
  listenForStories();
  startPresence();
  if (hasStaffPermissions()) {
    loadStudentsList();
    loadAdminActionLog();
    loadAdminCollections();
    applyWritingDeskTheme(getTeacherStorePreviewStats());
    if (["", "#crear", "#miscuentos"].includes(location.hash)) {
      showView("docente");
    }
  } else {
    applyWritingDeskTheme(getEmptyStudentStats());
    if (["#docente", "#revision", "#estudiantes", "#historial", "#importar"].includes(location.hash)) {
      showView("crear");
    }
    loadPublicCollections().then(loadStudentStats).then(renderStudentAchievementProfile);
  }
  const roleLabel = hasStaffPermissions() ? (hasAdminPermissions() ? "Administrador" : "Docente") : "Estudiante";
  els.welcomeLine.textContent = `Hola, ${state.name} (${roleLabel})`;
  updateRoleVisibility();
  updateCourseSummary();
  renderStories();
  
  // Cargar borrador desde la nube si existe
  if (typeof loadDraftFromCloud === "function") {
    loadDraftFromCloud();
  }
}

async function loadStudentsList() {
  if (!state.firebase) {
    if (state.allStudents && state.allStudents.length) {
      renderStudentsTable();
      updateCourseSummary();
      return;
    }
    els.studentsTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center">Modo local (sin Firebase). Los alumnos no se guardan en la nube.</td>
      </tr>
    `;
    updateCourseSummary();
    return;
  }
  try {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    const usersRef = firestore.collection(db, "users");
    const snapshot = await firestore.getDocs(usersRef);
    
    state.allStudents = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      if (getCanonicalRole(data.role) === "student") {
        state.allStudents.push(normalizeStudentRecord(data));
      }
    });
    
    state.allStudents.sort((a, b) => a.name.localeCompare(b.name));
    
    renderStudentsTable();
    updateCourseSummary();
  } catch (error) {
    console.error("Error cargando la lista de estudiantes:", error);
    els.studentsTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center" style="color: red;">No se pudo conectar con Firestore. Revisa tu conexiÃ³n o intenta nuevamente.</td>
      </tr>
    `;
  }
}

function renderStudentsTable() {
  els.studentsTableBody.innerHTML = "";
  
  if (!state.allStudents || state.allStudents.length === 0) {
    els.studentsTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center">No hay estudiantes registrados en este curso. Importa una lista para comenzar.</td>
      </tr>
    `;
    return;
  }
  
  const filterNivel = els.filterNivel.value;
  const filterLetra = els.filterLetra.value;
  const search = (els.studentSearchInput?.value || "").trim().toLowerCase();
  const statusFilter = els.studentStatusFilter?.value || "Todos";
  const sortMode = els.studentSortSelect?.value || "name";
  updateCourseSummary();
  
  const filteredStudents = state.allStudents.filter(student => {
    const curso = student.curso || "";
    const status = student.status || "Activo";
    const haystack = `${student.name || ""} ${student.rut || ""} ${student.email || ""}`.toLowerCase();
    let matchesNivel = filterNivel === "Todos";
    let matchesLetra = filterLetra === "Todas";
    
    if (filterNivel !== "Todos") {
      matchesNivel = curso.startsWith(filterNivel);
    }
    if (filterLetra !== "Todas") {
      matchesLetra = curso.endsWith(filterLetra);
    }
    
    return matchesNivel
      && matchesLetra
      && (!search || haystack.includes(search))
      && (statusFilter === "Todos" || status === statusFilter);
  }).sort((a, b) => {
    if (sortMode === "date") {
      return new Date(b.registeredAt || b.createdAt || 0).getTime() - new Date(a.registeredAt || a.createdAt || 0).getTime();
    }
    return String(a.name || "").localeCompare(String(b.name || ""), "es");
  });
  
  if (filteredStudents.length === 0) {
    els.studentsTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center">No hay estudiantes que coincidan con los filtros seleccionados.</td>
      </tr>
    `;
    return;
  }
  
  filteredStudents.forEach(student => {
    const status = student.status || "Activo";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${maskRut(student.rut)}</td>
      <td>${student.name || "-"}</td>
      <td>${student.curso || "-"}</td>
      <td><span class="student-status-badge">${status}</span></td>
      <td>${formatStoryDate(student.registeredAt || student.createdAt)}</td>
      <td>
        <button class="secondary-button compact-button" type="button" onclick="viewStudentDetails('${student.email}')">Ver detalles</button>
        <button class="btn btn-sm btn-danger danger-btn student-risk-action" onclick="deleteStudent('${student.email}')">Desactivar</button>
      </td>
    `;
    els.studentsTableBody.appendChild(tr);
  });
}

function normalizeStudentRecord(data) {
  return {
    ...data,
    status: data.status || "Activo",
    registeredAt: data.registeredAt?.toDate ? data.registeredAt.toDate().toISOString() : data.registeredAt,
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt
  };
}

function updateCourseSummary() {
  if (!els.activeCourseLabel) return;
  const selectedNivel = els.cursoNivel?.value || "";
  const selectedLetra = els.cursoLetra?.value || "";
  const filterNivel = els.filterNivel?.value || "Todos";
  const filterLetra = els.filterLetra?.value || "Todas";
  const courseLabel = selectedNivel && selectedLetra ? `${selectedNivel}${selectedLetra}` : "";
  const activeFilter = `${filterNivel !== "Todos" ? filterNivel : ""}${filterLetra !== "Todas" ? filterLetra : ""}`;
  const visibleStudents = (state.allStudents || []).filter(student => {
    const curso = student.curso || "";
    const matchesNivel = courseLabel ? curso.startsWith(selectedNivel) : (filterNivel === "Todos" || curso.startsWith(filterNivel));
    const matchesLetra = courseLabel ? curso.endsWith(selectedLetra) : (filterLetra === "Todas" || curso.endsWith(filterLetra));
    return matchesNivel && matchesLetra;
  });
  const selectedSummary = selectedNivel && selectedLetra ? getLastImportSummary(courseLabel) : null;
  els.activeCourseLabel.textContent = courseLabel ? `Curso activo: ${courseLabel}` : "Vista general de todos los cursos";
  els.activeLevelLetter.textContent = courseLabel || activeFilter || "Todos";
  els.studentCountLabel.textContent = String(visibleStudents.length);
  if (els.lastImportLabel) {
    els.lastImportLabel.textContent = selectedSummary
      ? `${formatStoryDate(selectedSummary.performedAt)} · ${selectedSummary.importedCount} importados`
      : "Sin registros";
  }
  if (els.databaseStatusLabel) {
    els.databaseStatusLabel.textContent = state.firebase ? "Firebase conectado" : "Modo local";
  }
  if (els.adminUserLabel) {
    els.adminUserLabel.textContent = state.name || "Docente";
  }
  updateTeacherDashboardMetrics();
}

function getSelectedCourse() {
  const selectedNivel = els.cursoNivel?.value || "";
  const selectedLetra = els.cursoLetra?.value || "";
  return selectedNivel && selectedLetra ? `${selectedNivel}${selectedLetra}` : "";
}

function updateTeacherDashboardMetrics() {
  if (!els.metricStudents) return;
  const course = getSelectedCourse();
  const students = (state.allStudents || []).filter(student => !course || student.curso === course);
  const stories = (state.stories || []).filter(story => !story.deleted && (!course || (story.course || story.curso) === course));
  const authorsWithStories = new Set(stories.flatMap(story => [story.author, story.authorId, story.authorEmail].filter(Boolean).map(value => String(value).toLowerCase())));
  const published = stories.filter(story => ["published", "approved"].includes(story.status || "published"));
  const pending = stories.filter(story => (story.status || "") === "pending_review");
  const deletedStories = (state.stories || []).filter(story => story.deleted || (story.status || "") === "deleted");
  const participatingStudents = students.filter(student => {
    const keys = [student.name, student.email, student.rut].filter(Boolean).map(value => String(value).toLowerCase());
    return keys.some(key => authorsWithStories.has(key));
  });
  const participation = students.length ? Math.round((participatingStudents.length / students.length) * 100) : 0;
  const inactive = students.filter(student => !participatingStudents.includes(student));
  const recent = [...stories].sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime()).slice(0, 3);

  els.metricStudents.textContent = String(students.length);
  els.metricPublishedStories.textContent = String(published.length);
  els.metricPendingStories.textContent = String(hasAdminPermissions() ? deletedStories.length : pending.length);
  const thirdCardLabel = els.metricPendingStories.closest("article")?.querySelector("span");
  const thirdCardHint = els.metricPendingStories.closest("article")?.querySelector("small");
  if (hasAdminPermissions()) {
    if (thirdCardLabel) thirdCardLabel.textContent = "Cuentos eliminados";
    if (thirdCardHint) thirdCardHint.textContent = "Ver cuentos";
  } else {
    if (thirdCardLabel) thirdCardLabel.textContent = "Cuentos por revisar";
    if (thirdCardHint) thirdCardHint.textContent = "Revisar ahora";
  }
  els.metricParticipation.textContent = `${participation}%`;
  els.metricParticipation.title = `ParticipaciÃƒÂ³n = ${participatingStudents.length} estudiantes con al menos un cuento / ${students.length} estudiantes registrados.`;
  renderAnalyticsList(els.recentStoriesList, recent.map(story => `${story.title || "Sin título"} â€” ${story.author || "AnÃ³nimo"} â€” ${story.course || story.curso || "Sin curso"}`), "Selecciona un curso para visualizar actividad reciente.");
  renderAnalyticsList(els.inactiveStudentsList, inactive.slice(0, 5).map(student => `${student.name} â€” ${student.curso || "Sin curso"}`), "No hay estudiantes sin participaciÃ³n en este curso.");
}

function setupDashboardCards() {
  const analyticsGrid = document.querySelector(".analytics-grid");
  const detailPanel = document.querySelector(".analytics-details-grid");
  if (!analyticsGrid || !detailPanel) return;
  const cards = Array.from(analyticsGrid.querySelectorAll("article"));
  const cardModes = ["students", "published", "pending", "participation"];
  const hints = ["Ver detalle", "Ver actividad", "Revisar ahora", "Ver estudiantes"];
  cards.forEach((card, index) => {
    card.classList.add("dashboard-card");
    if (index === 2) card.classList.add("priority-card");
    card.dataset.dashboardCard = cardModes[index] || "summary";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    if (!card.querySelector("small")) {
      const hint = document.createElement("small");
      hint.textContent = hints[index] || "Ver detalle";
      card.append(hint);
    }
    card.addEventListener("click", () => openDashboardCard(card.dataset.dashboardCard));
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openDashboardCard(card.dataset.dashboardCard);
      }
    });
  });
  detailPanel.classList.add("dashboard-detail-panel");
  detailPanel.hidden = true;
}

function openDashboardCard(mode) {
  const detailPanel = document.querySelector(".dashboard-detail-panel") || document.querySelector(".analytics-details-grid");
  if (!detailPanel) return;
  document.querySelectorAll(".dashboard-card").forEach(card => {
    card.classList.toggle("is-selected", card.dataset.dashboardCard === mode);
  });
  detailPanel.hidden = false;
  if (mode === "pending") {
    if (hasAdminPermissions()) {
      if (els.storyStatusFilter) els.storyStatusFilter.value = "deleted";
      showView("cuentos");
    } else {
      showView("revision");
    }
    return;
  }
  if (mode === "published") {
    detailPanel.querySelectorAll("section").forEach((section, index) => section.hidden = index !== 0);
  } else {
    detailPanel.querySelectorAll("section").forEach((section, index) => section.hidden = index !== 1);
  }
  detailPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderAnalyticsList(container, items, emptyText) {
  if (!container) return;
  if (!items.length) {
    container.innerHTML = `<p class="muted-small">${emptyText}</p>`;
    return;
  }
  container.innerHTML = items.map(item => `<p>${item}</p>`).join("");
}

async function loadAdminCollections() {
  if (!hasAdminPermissions()) return;
  if (!state.firebase) {
    state.challenges = JSON.parse(localStorage.getItem("admin_challenges") || "[]");
    state.titleRules = JSON.parse(localStorage.getItem("admin_title_rules") || "[]");
    state.adminDrafts = [];
    ensureDefaultTitleRules();
    ensureSimpleDefaultChallenges();
    renderChallengesAdmin();
    renderAdminCourses();
    return;
  }
  try {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    const [challengeSnap, titleSnap] = await Promise.all([
      firestore.getDocs(firestore.collection(db, "challenges")),
      firestore.getDocs(firestore.collection(db, "titleRules"))
    ]);
    state.challenges = challengeSnap.docs.map(doc => normalizeAdminDoc(doc.id, doc.data()));
    state.titleRules = titleSnap.docs.map(doc => normalizeAdminDoc(doc.id, doc.data()));
    await loadAdminDrafts();
    ensureDefaultTitleRules();
    ensureSimpleDefaultChallenges();
    renderChallengesAdmin();
    renderAdminCourses();
  } catch (error) {
    console.info("No se pudieron cargar desafÃ­os o títulos.", error);
  }
}

async function loadAdminDrafts() {
  if (!state.firebase || !hasAdminPermissions()) return;
  try {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    const snapshot = await firestore.getDocs(firestore.collectionGroup(db, "drafts"));
    state.adminDrafts = snapshot.docs.map(doc => normalizeAdminDraft(doc));
    renderStories();
  } catch (error) {
    state.adminDrafts = [];
    console.info("No se pudieron cargar borradores administrativos.", error);
  }
}

function normalizeAdminDraft(docSnap) {
  const data = docSnap.data();
  const ownerEmail = docSnap.ref.parent?.parent?.id || data.authorEmail || data.authorId || "";
  const updatedAt = data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || data.createdAt || new Date().toISOString();
  return {
    id: `admin-draft:${ownerEmail}:${docSnap.id}`,
    draftId: docSnap.id,
    draftOwnerEmail: ownerEmail,
    title: data.title || "Borrador sin título",
    body: data.body || "",
      author: data.author || data.authorName || ownerEmail || "Sin autor",
      authorId: data.authorId || ownerEmail,
      authorEmail: data.authorEmail || ownerEmail,
      authorEquippedFrame: data.authorEquippedFrame || "",
      authorEquippedTitleEffect: data.authorEquippedTitleEffect || "",
      course: data.course || data.curso || "",
    status: "draft",
    createdAt: data.createdAt || updatedAt,
    updatedAt,
    oracleResults: Array.isArray(data.oracleResults) ? data.oracleResults : [],
    ratingSum: 0,
    ratingCount: 0,
    comments: [],
    isAdminDraftRecord: true
  };
}

function normalizeAdminDoc(id, data) {
  return {
    id,
    ...data,
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt,
    updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt
  };
}

function ensureDefaultTitleRules() {
  const defaultTitleRules = [
    [1, "Novato de las Historias"], [3, "So\u00f1ador Creativo"], [5, "Papel y Pluma"],
    [10, "Aprendiz de Escritor"], [15, "Narrador Valiente"], [20, "Creador de Aventuras"],
    [25, "Explorador de Mundos"], [30, "Tejedor de Tramas"], [35, "Guardi\u00e1n de Relatos"],
    [40, "Maestro de la Imaginaci\u00f3n"], [45, "Autor Destacado"], [50, "Leyenda de las Historias"],
    [55, "Forjador de Personajes"], [60, "Arquitecto de Mundos"], [65, "Br\u00fajula de Aventuras"],
    [70, "Cronista del Curso"], [75, "Inventor de Destinos"], [80, "Guardi\u00e1n de la Biblioteca"],
    [85, "Voz de la Fantas\u00eda"], [90, "Embajador de Relatos"], [95, "Alquimista de Palabras"],
    [100, "Capit\u00e1n de Historias"], [110, "Centinela de la Imaginaci\u00f3n"], [120, "Sabio de los Cuentos"],
    [130, "Maestro de Traves\u00edas"], [140, "Heredero de Leyendas"], [150, "Soberano del Relato"],
    [165, "Creador de Universos"], [180, "Orfebre de Finales"], [200, "Leyenda Infinita"],
    [225, "Gran Maestro Narrador"], [250, "Inmortal de las Historias"]
  ].map(([requiredCompletedChallenges, name]) => ({
    id: `default-${requiredCompletedChallenges}`,
    name,
    requiredCompletedChallenges,
    status: "active",
    isDefaultPreview: true
  }));
  const currentRules = Array.isArray(state.titleRules) ? state.titleRules : [];
  const existingNames = new Set(currentRules.map(rule => String(rule.name || "").toLowerCase()));
  const existingIds = new Set(currentRules.map(rule => String(rule.id || "").toLowerCase()));
  state.titleRules = [
    ...currentRules,
    ...defaultTitleRules.filter(rule => !existingIds.has(rule.id.toLowerCase()) && !existingNames.has(rule.name.toLowerCase()))
  ];
}

function ensureSimpleDefaultChallenges() {
  const defaultChallenges = [
    ["default-challenge-oracle-2", "Consulta inicial", "Utiliza el Or\u00e1culo 2 veces.", "oracle_uses", 2, "Aprendiz del Or\u00e1culo"],
    ["default-challenge-oracle-5", "Voz del destino", "Utiliza el Or\u00e1culo 5 veces.", "oracle_uses", 5, "Viajero del Or\u00e1culo"],
    ["default-challenge-oracle-15", "Maestro del Or\u00e1culo", "Utiliza el Or\u00e1culo 15 veces.", "oracle_uses", 15, "Maestro del Or\u00e1culo"],
    ["default-challenge-votes-5", "Primeros lectores", "Consigue 5 votos en tus cuentos.", "votes_received", 5, "Autor Le\u00eddo"],
    ["default-challenge-votes-15", "Favorito del curso", "Consigue 15 votos en tus cuentos.", "votes_received", 15, "Favorito del Curso"],
    ["default-challenge-publish-3", "Constancia escritora", "Publica 3 cuentos.", "stories_published", 3, "Escritor Constante"],
    ["default-challenge-keyword-monstruo", "Historia monstruosa", "Crea una historia que hable de un monstruo.", "keyword", 1, "Cazador de Monstruos", "monstruo"],
    ["default-challenge-keyword-magia", "Toque de magia", "Crea una historia que use la palabra magia.", "keyword", 1, "Narrador M\u00e1gico", "magia"]
  ].map(([id, title, description, type, target, rewardTitle, keyword]) => ({
    id,
    title,
    description,
    type,
    target,
    rewardTitle,
    keyword: keyword || "",
    status: "active",
    assignedCourses: ["all"],
    startDate: "",
    endDate: "",
    createdBy: "system",
    createdByName: "Biblioteca de desaf\u00edos",
    createdAt: "default",
    updatedAt: "default",
    isDefaultChallenge: true,
    suggestedCharacter: "",
    suggestedPlace: "",
    suggestedObject: "",
    specialCondition: ""
  }));
  const customChallenges = (state.challenges || []).filter(challenge => !challenge.isDefaultChallenge);
  const customTitles = new Set(customChallenges.map(challenge => String(challenge.title || "").toLowerCase()));
  state.challenges = [
    ...customChallenges,
    ...defaultChallenges.filter(challenge => !customTitles.has(challenge.title.toLowerCase()))
  ];
}

const CLUB_STORE_CATEGORIES = [
  ["all", "Todos", "Todas las recompensas ordenadas por costo."],
  ["frame", "Marcos", "Decora el borde de tu perfil."],
  ["background", "Fondos", "Cambia el ambiente de tu tarjeta."],
  ["desk_theme", "Mesa de escritura", "Personaliza el lugar donde escribes."],
  ["title_effect", "Efectos", "Da magia al título equipado."]
];

const CLUB_STORE_REWARDS = [
  { id: "marco_basico", name: "Marco básico de escritor", category: "frame", cost: 80, emoji: "✏️", description: "Un marco escolar para comenzar tu identidad de autor.", isActive: true },
  { id: "marco_azul_creativo", name: "Marco azul creativo", category: "frame", cost: 120, emoji: "💙", description: "Un marco brillante para ideas frescas.", isActive: true },
  { id: "marco_bosque_encantado", name: "Marco bosque encantado", category: "frame", cost: 160, emoji: "🌳", description: "Hojas, ramas y misterio para cuentos de aventura.", isActive: true },
  { id: "marco_monstruoso", name: "Marco monstruoso", category: "frame", cost: 200, emoji: "🧟", description: "Un marco especial para historias misteriosas.", requiredTitle: "Cazador de Monstruos", isActive: true },
  { id: "marco_oraculo", name: "Marco del Oráculo", category: "frame", cost: 240, emoji: "🔮", description: "Un marco para quienes invocan ideas del destino.", requiredTitle: "Aprendiz del Oráculo", isActive: true },
  { id: "marco_legendario_dorado", name: "Marco legendario dorado", category: "frame", cost: 400, emoji: "🏆", description: "Dorado, solemne y reservado para grandes trayectorias.", requiredTitle: "Leyenda de las Historias", isActive: true },
  { id: "fondo_cuaderno", name: "Fondo cuaderno clásico", category: "background", cost: 100, emoji: "📓", description: "Textura de cuaderno para escritores constantes.", isActive: true },
  { id: "fondo_biblioteca_magica", name: "Fondo biblioteca mágica", category: "background", cost: 160, emoji: "📚", description: "Estantes luminosos y ambiente de lectura.", isActive: true },
  { id: "fondo_castillo", name: "Fondo castillo misterioso", category: "background", cost: 220, emoji: "🏰", description: "Un escenario ideal para secretos y misiones.", isActive: true },
  { id: "fondo_galaxia", name: "Fondo galaxia narrativa", category: "background", cost: 280, emoji: "🌌", description: "Para autores que escriben universos enteros.", isActive: true },
  { id: "fondo_bosque_cuentos", name: "Fondo bosque de cuentos", category: "background", cost: 320, emoji: "🍃", description: "Un fondo profundo para relatos de naturaleza y magia.", isActive: true },
  { id: "fondo_mundo_legendario", name: "Fondo mundo legendario", category: "background", cost: 500, emoji: "🗺️", description: "Un mapa épico para perfiles memorables.", requiredTitle: "Creador de Universos", isActive: true },
  { id: "mesa_rosada", name: "Mesa rosada creativa", category: "desk_theme", cost: 120, emoji: "🌸", description: "Un escritorio alegre con tonos rosados para cuentos dulces y expresivos.", isActive: true },
  { id: "mesa_azul", name: "Mesa azul tranquila", category: "desk_theme", cost: 150, emoji: "💙", description: "Una mesa azul clara para escribir con calma y concentración.", isActive: true },
  { id: "mesa_verde", name: "Mesa verde natural", category: "desk_theme", cost: 180, emoji: "🌿", description: "Un ambiente verde para imaginar aventuras, jardines y viajes.", isActive: true },
  { id: "mesa_lila", name: "Mesa lila fantástica", category: "desk_theme", cost: 220, emoji: "💜", description: "Colores suaves para historias mágicas y personajes soñadores.", isActive: true },
  { id: "mesa_amarilla", name: "Mesa amarilla luminosa", category: "desk_theme", cost: 260, emoji: "☀️", description: "Una mesa brillante para escribir ideas con energía y humor.", isActive: true },
  { id: "mesa_coral", name: "Mesa coral aventurera", category: "desk_theme", cost: 320, emoji: "🧡", description: "Un escritorio cálido para relatos con acción, viajes y descubrimientos.", isActive: true },
  { id: "mesa_noche", name: "Mesa noche estrellada", category: "desk_theme", cost: 420, emoji: "🌙", description: "Un rincón nocturno para cuentos misteriosos y finales inesperados.", requiredTitle: "Cazador de Monstruos", isActive: true },
  { id: "mesa_oraculo", name: "Mesa del Oráculo", category: "desk_theme", cost: 520, emoji: "🔮", description: "Una mesa especial para escritores que buscan inspiración legendaria.", requiredTitle: "Aprendiz del Oráculo", isActive: true },
  { id: "efecto_brillo_suave", name: "Brillo suave para título equipado", category: "title_effect", cost: 180, emoji: "💫", description: "Un brillo amable sobre tu título actual.", isActive: true },
  { id: "efecto_sombra_magica", name: "Sombra mágica", category: "title_effect", cost: 240, emoji: "🌙", description: "Una sombra encantada para destacar tu identidad.", isActive: true },
  { id: "efecto_destello_animado", name: "Destello animado", category: "title_effect", cost: 320, emoji: "⚡", description: "Pequeños destellos para títulos con energía.", isActive: true },
  { id: "efecto_aura_oraculo", name: "Aura del Oráculo", category: "title_effect", cost: 450, emoji: "🔮", description: "Un aura especial para escritores guiados por el destino.", requiredTitle: "Aprendiz del Oráculo", isActive: true },
  { id: "efecto_legendario", name: "Efecto legendario", category: "title_effect", cost: 700, emoji: "👑", description: "El efecto más exclusivo del Club de las Historias.", requiredTitle: "Leyenda de las Historias", isActive: true }
];

const PERGAMIN_LIMITS = {
  read_story: 3,
  rate_story: 5,
  comment_story: 3,
  save_draft: 2,
  spell_check: 1,
  oracle_use: 3
};

const PERGAMIN_ICON = "\u{1F4DC}";

function renderAdminCourses() {
  if (!els.adminCoursesGrid) return;
  const courses = new Map();
  (state.allStudents || []).forEach(student => {
    const course = student.course || student.curso || "Sin curso";
    if (!courses.has(course)) courses.set(course, { course, students: [], stories: [] });
    courses.get(course).students.push(student);
  });
  (state.stories || []).forEach(story => {
    const course = story.course || story.curso || "Sin curso";
    if (!courses.has(course)) courses.set(course, { course, students: [], stories: [] });
    courses.get(course).stories.push(story);
  });
  const rows = [...courses.values()].sort((a, b) => a.course.localeCompare(b.course, "es"));
  if (!rows.length) {
    els.adminCoursesGrid.innerHTML = `<div class="empty-state"><strong>No hay cursos todavÃ­a.</strong><p>Importa estudiantes para crear cursos y empezar a ver participaciÃ³n.</p><button class="primary-button compact-button" type="button" onclick="showView('importar')">Ir a Importaciones</button></div>`;
    return;
  }
  els.adminCoursesGrid.innerHTML = rows.map(row => {
    const published = row.stories.filter(story => !story.deleted && ["published", "approved"].includes(story.status || "published")).length;
    const deleted = row.stories.filter(story => story.deleted || story.status === "deleted").length;
    const activeStudents = row.students.filter(student => student.active !== false && !student.disabled).length;
    const participation = row.students.length ? Math.round((new Set(row.stories.map(story => story.authorId || story.authorEmail || story.author)).size / row.students.length) * 100) : 0;
    const lastStory = row.stories.sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())[0];
    return `<article class="admin-data-card">
      <strong>${escapeHtml(row.course)}</strong>
      <dl>
        <div><dt>Estudiantes</dt><dd>${row.students.length}</dd></div>
        <div><dt>Activos</dt><dd>${activeStudents}</dd></div>
        <div><dt>Cuentos publicados</dt><dd>${published}</dd></div>
        <div><dt>Eliminados</dt><dd>${deleted}</dd></div>
        <div><dt>ParticipaciÃ³n</dt><dd>${participation}%</dd></div>
        <div><dt>Ãšltima actividad</dt><dd>${lastStory ? formatStoryDate(lastStory.updatedAt || lastStory.createdAt) : "Sin actividad"}</dd></div>
      </dl>
      <div class="quick-actions-row">
        <button class="secondary-button compact-button" type="button" onclick="filterAdminCourse('${escapeHtml(row.course)}','students')">Ver estudiantes</button>
        <button class="secondary-button compact-button" type="button" onclick="filterAdminCourse('${escapeHtml(row.course)}','stories')">Ver cuentos</button>
      </div>
    </article>`;
  }).join("");
}

window.filterAdminCourse = function(course, target) {
  if (target === "students") {
    const level = course.slice(0, -1);
    const letter = course.slice(-1);
    if (els.filterNivel) els.filterNivel.value = level || "Todos";
    if (els.filterLetra) els.filterLetra.value = letter || "Todas";
    renderStudentsTable();
    showView("estudiantes");
  } else {
    if (els.storyCourseFilter) els.storyCourseFilter.value = course;
    renderStories();
    showView("cuentos");
  }
};

function updateChallengeAutomationFields() {
  if (!els.challengeTypeInput || !els.challengeKeywordInput || !els.challengeTargetInput) return;
  const isKeywordChallenge = els.challengeTypeInput.value === "keyword";
  els.challengeKeywordInput.disabled = !isKeywordChallenge;
  els.challengeKeywordInput.required = isKeywordChallenge;
  els.challengeKeywordInput.closest("label")?.classList.toggle("is-disabled", !isKeywordChallenge);
  if (isKeywordChallenge && Number(els.challengeTargetInput.value || 1) < 1) {
    els.challengeTargetInput.value = "1";
  }
}

async function handleChallengeSubmit(event) {
  event.preventDefault();
  if (!hasAdminPermissions()) return;
  const title = els.challengeTitleInput.value.trim();
  const description = els.challengeDescriptionInput.value.trim();
  const type = els.challengeTypeInput?.value || "keyword";
  const target = Math.max(Number(els.challengeTargetInput?.value || 1), 1);
  const keyword = els.challengeKeywordInput?.value.trim() || "";
  const rewardTitle = els.challengeRewardTitleInput?.value.trim() || "";
  if (!title || !description) return;
  if (!rewardTitle) {
    alert("Agrega el titulo que se desbloqueara al completar el desafio.");
    els.challengeRewardTitleInput?.focus();
    return;
  }
  if (type === "keyword" && !keyword) {
    alert("Agrega la palabra clave que debe aparecer en el cuento.");
    els.challengeKeywordInput?.focus();
    return;
  }
  const challenge = {
    title,
    description,
    type,
    target,
    keyword: type === "keyword" ? keyword : "",
    rewardTitle,
    suggestedCharacter: els.challengeCharacterInput.value.trim(),
    suggestedPlace: els.challengePlaceInput.value.trim(),
    suggestedObject: els.challengeObjectInput.value.trim(),
    specialCondition: els.challengeConditionInput.value.trim(),
    assignedCourses: parseCourseList(els.challengeCoursesInput.value),
    startDate: els.challengeStartInput.value || "",
    endDate: els.challengeEndInput.value || "",
    status: els.challengeStatusInput.value || "active",
    createdBy: state.email || state.rut || "",
    createdByName: state.name || "Administrador",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  try {
    if (state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      await firestore.addDoc(firestore.collection(db, "challenges"), {
        ...challenge,
        createdAt: firestore.serverTimestamp(),
        updatedAt: firestore.serverTimestamp()
      });
    } else {
      state.challenges.unshift({ ...challenge, id: crypto.randomUUID() });
      localStorage.setItem("admin_challenges", JSON.stringify(state.challenges));
    }
    await writeAdminActionLog({
      storyId: "",
      storyTitle: title,
      originalAuthorId: "",
      originalAuthorName: "",
      courseId: challenge.assignedCourses.join(", "),
      previousStatus: "created",
      action: "challenge_created",
      performedByRole: state.role || "admin",
      performedByName: state.name || "Administrador",
      performedById: state.email || state.rut || "",
      performedAt: new Date().toISOString(),
      reason: "CreaciÃ³n de desafÃ­o",
      votesCount: 0,
      averageRating: 0
    });
    els.challengeForm.reset();
    updateChallengeAutomationFields();
    await loadAdminCollections();
  } catch (error) {
    alert("No se pudo guardar el desafÃ­o.");
    console.error(error);
  }
}

function parseCourseList(value = "") {
  const clean = value.trim();
  if (!clean || /^todos$/i.test(clean)) return ["all"];
  return clean.split(",").map(item => item.trim().toUpperCase()).filter(Boolean);
}

async function handleTitleRuleSubmit(event) {
  event.preventDefault();
  if (!hasAdminPermissions()) return;
  const requiredCompletedChallenges = Number(els.titleRequiredInput.value);
  const name = els.titleNameInput.value.trim();
  if (!requiredCompletedChallenges || !name) return;
  const rule = {
    name,
    requiredCompletedChallenges,
    status: els.titleStatusInput.value || "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: state.email || state.rut || ""
  };
  try {
    if (state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      await firestore.addDoc(firestore.collection(db, "titleRules"), {
        ...rule,
        createdAt: firestore.serverTimestamp(),
        updatedAt: firestore.serverTimestamp()
      });
    } else {
      state.titleRules.push({ ...rule, id: crypto.randomUUID() });
      localStorage.setItem("admin_title_rules", JSON.stringify(state.titleRules));
    }
    await writeAdminActionLog({
      storyId: "",
      storyTitle: name,
      originalAuthorId: "",
      originalAuthorName: "",
      courseId: "",
      previousStatus: "created",
      action: "title_created",
      performedByRole: state.role || "admin",
      performedByName: state.name || "Administrador",
      performedById: state.email || state.rut || "",
      performedAt: new Date().toISOString(),
      reason: `Requiere ${requiredCompletedChallenges} desafÃ­os`,
      votesCount: 0,
      averageRating: 0
    });
    els.titleRuleForm.reset();
    await loadAdminCollections();
  } catch (error) {
    alert("No se pudo guardar el título.");
    console.error(error);
  }
}

function renderChallengesAdmin() {
  if (!els.challengesList || !els.titleRulesList) return;
  const activeChallenges = (state.challenges || []).filter(item => item.status === "active");
  const activeTitles = (state.titleRules || []).filter(item => item.status === "active");
  if (els.metricActiveChallenges) els.metricActiveChallenges.textContent = String(activeChallenges.length);
  if (els.metricActiveTitles) els.metricActiveTitles.textContent = String(activeTitles.length);
  if (els.metricTopChallenge) els.metricTopChallenge.textContent = activeChallenges[0]?.title || "-";
  els.challengesList.innerHTML = state.challenges.length
    ? state.challenges.map(challenge => `<article class="admin-data-card">
        <strong>${escapeHtml(challenge.title)}</strong>
        <p>${escapeHtml(challenge.description || "")}</p>
        <dl>
          <div><dt>Tipo</dt><dd>${challenge.isDefaultChallenge ? "Base" : "Creado"}</dd></div>
          <div><dt>Modo</dt><dd>${getChallengeTypeLabel(challenge)}</dd></div>
          <div><dt>Objetivo</dt><dd>${escapeHtml(getChallengeObjectiveLabel(challenge))}</dd></div>
          <div><dt>Titulo</dt><dd>${escapeHtml(challenge.rewardTitle || "-")}</dd></div>
          <div><dt>Cursos</dt><dd>${escapeHtml((challenge.assignedCourses || ["all"]).join(", "))}</dd></div>
          <div><dt>Estado</dt><dd>${getAdminStatusLabel(challenge.status)}</dd></div>
          <div><dt>Inicio</dt><dd>${challenge.startDate || "-"}</dd></div>
          <div><dt>Cierre</dt><dd>${challenge.endDate || "-"}</dd></div>
        </dl>
      </article>`).join("")
    : `<div class="empty-state"><strong>No hay desafÃ­os activos.</strong><p>Crea un desafÃ­o para motivar nuevas historias.</p></div>`;
  els.titleRulesList.innerHTML = state.titleRules
    .sort((a, b) => Number(a.requiredCompletedChallenges) - Number(b.requiredCompletedChallenges))
    .map(rule => `<article class="admin-data-card title-rule-card">
      <strong>${Number(rule.requiredCompletedChallenges)} desafÃ­o${Number(rule.requiredCompletedChallenges) === 1 ? "" : "s"}</strong>
      <p class="title-gradient">${escapeHtml(rule.name)}</p>
      <span class="student-status-badge">${getAdminStatusLabel(rule.status)}</span>
    </article>`).join("");
}

function getChallengeTypeLabel(challenge = {}) {
  return ({
    keyword: "Palabra clave",
    oracle_uses: "Uso del Oraculo",
    votes_received: "Votos recibidos",
    stories_published: "Cuentos publicados"
  }[challenge.type] || (challenge.isDefaultChallenge ? "Automatico" : "Consigna"));
}

function getChallengeObjectiveLabel(challenge = {}) {
  const target = Math.max(Number(challenge.target || 1), 1);
  if (challenge.type === "oracle_uses") return `${target} uso${target === 1 ? "" : "s"} del Oraculo`;
  if (challenge.type === "votes_received") return `${target} voto${target === 1 ? "" : "s"}`;
  if (challenge.type === "stories_published") return `${target} cuento${target === 1 ? "" : "s"} publicado${target === 1 ? "" : "s"}`;
  if (challenge.type === "keyword") return `Usar "${challenge.keyword || challenge.specialCondition || "palabra clave"}"`;
  return challenge.specialCondition || "Completar la consigna";
}

function getAdminStatusLabel(status = "active") {
  return ({ active: "Activo", inactive: "Inactivo", archived: "Archivado", expired: "Vencido" }[status] || status);
}

function updateSettingsStatus() {
  if (els.settingsFirebaseStatus) {
    els.settingsFirebaseStatus.textContent = state.firebase ? "Firebase conectado" : "Firebase no conectado";
  }
  if (els.settingsDriveStatus) {
    els.settingsDriveStatus.textContent = state.driveUploadEndpoint ? "Drive conectado" : "Drive sin endpoint configurado";
  }
}

async function loadAdminActionLog() {
  if (!els.adminActionLogList || !hasStaffPermissions()) return;

  let logs = JSON.parse(localStorage.getItem("admin_action_logs") || "[]");
  if (state.firebase) {
    try {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      const logsRef = firestore.collection(db, "adminActionLogs");
      const logsQuery = firestore.query(logsRef, firestore.orderBy("performedAt", "desc"), firestore.limit(12));
      const snapshot = await firestore.getDocs(logsQuery);
      logs = snapshot.docs.map(doc => normalizeAdminLog(doc.id, doc.data()));
    } catch (error) {
      console.info("No se pudo leer el historial administrativo remoto. Usando historial local.", error);
    }
  }

  renderAdminActionLog(logs.slice(0, 12));
}

function normalizeAdminLog(id, data) {
  return {
    id,
    ...data,
    performedAt: data.performedAt?.toDate ? data.performedAt.toDate().toISOString() : data.performedAt
  };
}

function renderAdminActionLog(logs) {
  if (!els.adminActionLogList) return;
  els.adminActionLogList.innerHTML = "";
  if (!logs.length) {
    els.adminActionLogList.innerHTML = '<p class="muted-small">Aún no hay acciones administrativas registradas.</p>';
    return;
  }

  logs.forEach(log => {
    const article = document.createElement("article");
    article.className = "admin-log-item";
    const actionLabel = {
      delete: "Eliminó cuento",
      hide: "Ocultó cuento",
      approve: "Aprobó cuento",
      restore: "Restauró cuento",
      import_course: "Importó curso",
      add_staff: "Añadió administrador",
      delete_student: "Eliminó estudiante",
      delete_course: "Borró curso"
    }[log.action] || log.action || "Acción";
    const date = formatStoryDate(log.performedAt);
    article.innerHTML = `
      <strong>${escapeHtml(cleanDisplayText(actionLabel))}</strong>
      <span>${escapeHtml(cleanDisplayText(log.storyTitle || "Registro administrativo"))}</span>
      <small>${escapeHtml(cleanDisplayText(log.performedByName || "Docente"))} · ${date} · Motivo: ${escapeHtml(cleanDisplayText(log.reason || "Sin motivo indicado"))}</small>
    `;
    els.adminActionLogList.append(article);
  });
}

async function handleStaffManagementSubmit(event) {
  event.preventDefault();
  if (!hasAdminPermissions()) {
    showStaffManagementMessage("Solo administradores pueden añadir docentes o administradores.", true);
    return;
  }
  if (!state.firebase) {
    showStaffManagementMessage("Firebase no está conectado. No se pudo guardar el perfil.", true);
    return;
  }

  const name = (els.staffNameInput?.value || "").trim();
  const normalizedRut = normalizeRut(els.staffRutInput?.value || "");
  const role = els.staffRoleSelect?.value === "admin" ? "admin" : "teacher";
  if (!name || !normalizedRut) {
    showStaffManagementMessage("Ingresa un nombre y un RUT válido.", true);
    return;
  }

  const email = `${normalizedRut}@docentes.cl`;
  const result = await showConfirmDialog({
    title: role === "admin" ? "Añadir administrador" : "Añadir docente",
    message: `Se guardará el perfil de ${name} con RUT ${maskRut(normalizedRut)} como ${role === "admin" ? "administrador" : "docente"}.`,
    secondary: `El correo de acceso generado será ${email}. Esta acción quedará registrada en el historial administrativo.`,
    confirmText: "Guardar perfil",
    requireReason: true
  });
  if (!result.confirmed) return;

  els.saveStaffUserBtn.disabled = true;
  els.saveStaffUserBtn.textContent = "Guardando...";
  try {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    await firestore.setDoc(firestore.doc(db, "users", email), {
      name,
      rut: normalizedRut,
      email,
      role,
      active: true,
      updatedAt: firestore.serverTimestamp(),
      updatedBy: state.email || state.rut || "",
      updatedByName: state.name || "Administrador",
      createdAt: firestore.serverTimestamp(),
      createdBy: state.email || state.rut || "",
      createdByName: state.name || "Administrador"
    }, { merge: true });

    await writeAdminActionLog({
      storyId: "",
      storyTitle: role === "admin" ? "Añadir administrador" : "Añadir docente",
      originalAuthorId: email,
      originalAuthorName: name,
      courseId: "",
      previousStatus: "manual_staff_create",
      action: "add_staff",
      performedByRole: state.role || "admin",
      performedByName: state.name || "Administrador",
      performedById: state.email || state.rut || "",
      performedAt: new Date().toISOString(),
      reason: result.reason || "Alta manual de perfil",
      votesCount: 0,
      averageRating: 0
    });

    els.staffManagementForm.reset();
    showStaffManagementMessage(`Perfil guardado: ${name} (${role === "admin" ? "admin" : "docente"}). Correo: ${email}`, false);
    await loadAdminActionLog();
  } catch (error) {
    console.error("No se pudo guardar el perfil de equipo:", error);
    showStaffManagementMessage(`No se pudo guardar el perfil: ${error.message}`, true);
  } finally {
    els.saveStaffUserBtn.disabled = false;
    els.saveStaffUserBtn.textContent = "Guardar perfil";
  }
}

function showStaffManagementMessage(message, isError = false) {
  if (!els.staffManagementMessage) return;
  els.staffManagementMessage.textContent = message;
  els.staffManagementMessage.hidden = false;
  els.staffManagementMessage.classList.toggle("import-validation-msg", Boolean(isError));
}

async function handleExcelFileChange(event) {
  const [file] = event.target.files;
  state.selectedExcelFile = file || null;
  state.importPreview = null;
  els.selectedExcelFile.textContent = file ? `${file.name} · ${formatBytes(file.size)}` : "Sin archivo seleccionado";
  clearImportMessages();
  renderImportPreview();
  if (file) await buildImportPreview();
}

async function handleExcelUploadSubmit(event) {
  event.preventDefault();
  clearImportMessages();

  if (!canImportStudents()) {
    showImportValidation("No tienes permisos para importar estudiantes.");
    return;
  }
  if (!els.cursoNivel.value || !els.cursoLetra.value) {
    showImportValidation("Selecciona nivel y letra antes de importar la lista.");
    return;
  }
  if (!state.selectedExcelFile) {
    showImportValidation("No has seleccionado ningÃºn archivo. Sube una lista Excel o CSV para continuar.");
    return;
  }
  if (!state.importPreview) {
    await buildImportPreview();
  }
  if (!state.importPreview || !state.importPreview.validStudents.length) {
    showImportValidation("No hay estudiantes vÃ¡lidos listos para importar. Revisa las observaciones de la vista previa.");
    return;
  }

  const result = await showConfirmDialog({
    title: "Confirmar importaciÃ³n",
    message: `Se importarÃ¡n ${state.importPreview.validStudents.length} estudiantes al curso ${state.importPreview.course}.`,
    secondary: "Esta acciÃ³n quedarÃ¡ registrada en el historial administrativo. Revisa la vista previa antes de continuar.",
    confirmText: "Importar estudiantes",
    requireReason: true
  });
  if (!result.confirmed) return;

  await importValidatedStudents(result.reason);
}

async function buildImportPreview() {
  clearImportMessages();
  els.importBtn.disabled = true;
  state.importPreview = null;

  const file = state.selectedExcelFile;
  if (!file) {
    showImportValidation("No has seleccionado ningÃºn archivo. Sube una lista Excel o CSV para continuar.");
    renderImportPreview();
    return;
  }

  if (!isValidSpreadsheetFile(file)) {
    showImportValidation("El archivo no tiene un formato compatible. Usa Excel (.xlsx, .xls) o CSV.");
    renderImportPreview();
    return;
  }

  if (!els.cursoNivel.value || !els.cursoLetra.value) {
    showImportValidation("Selecciona nivel y letra antes de importar la lista.");
    renderImportPreview();
    return;
  }

  try {
    const rows = await readSpreadsheetRows(file);
    state.importPreview = validateImportRows(rows, `${els.cursoNivel.value}${els.cursoLetra.value}`, file.name);
    renderImportPreview();
  } catch (error) {
    console.error("Error al previsualizar archivo:", error);
    showImportValidation(error.message || "El archivo no se pudo leer. Usa una plantilla Excel o CSV vÃ¡lida.");
    renderImportPreview();
  }
}

async function readSpreadsheetRows(file) {
  const XLSX = await loadXLSXLibrary();
  const arrayBuffer = await readExcelFile(file);
  const workbook = XLSX.read(arrayBuffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("El archivo no contiene hojas con datos.");
  }
  const worksheet = workbook.Sheets[firstSheetName];
  return XLSX.utils.sheet_to_json(worksheet, { header: 1 });
}

function validateImportRows(rows, course, fileName) {
  const nonEmptyRows = rows.filter(row => row && row.some(cell => String(cell ?? "").trim()));
  if (!nonEmptyRows.length) {
    throw new Error("El archivo estÃ¡ vacÃ­o. Usa la plantilla y agrega estudiantes antes de importar.");
  }

  const existingByRut = new Set((state.allStudents || [])
    .filter(student => student.curso === course)
    .map(student => student.rut));
  const seenInFile = new Set();
  const validStudents = [];
  const invalidRows = [];
  let duplicateCount = 0;
  let incompleteCount = 0;
  let existingCount = 0;

  nonEmptyRows.forEach((row, index) => {
    const rawRut = String(row[0] ?? "").trim();
    const rawName = String(row[1] ?? "").trim();
    if (rawRut.toLowerCase() === "rut" || rawName.toLowerCase() === "nombre") return;

    const normalizedRut = normalizeRut(rawRut);
    const rowNumber = index + 1;
    const base = { rowNumber, rut: rawRut, name: rawName };

    if (!rawRut || !rawName) {
      incompleteCount++;
      invalidRows.push({ ...base, status: "Incompleto", message: "Falta RUT o nombre." });
      return;
    }
    if (!normalizedRut) {
      incompleteCount++;
      invalidRows.push({ ...base, status: "Incompleto", message: "El RUT no tiene un formato vÃ¡lido." });
      return;
    }
    if (seenInFile.has(normalizedRut)) {
      duplicateCount++;
      invalidRows.push({ ...base, rut: normalizedRut, status: "Duplicado", message: "RUT repetido dentro del archivo." });
      return;
    }
    if (existingByRut.has(normalizedRut)) {
      existingCount++;
      invalidRows.push({ ...base, rut: normalizedRut, status: "Duplicado", message: "Ya existe en el curso activo." });
      return;
    }

    seenInFile.add(normalizedRut);
    validStudents.push({
      rut: normalizedRut,
      name: rawName,
      email: `${normalizedRut}@cuentos.cl`,
      role: "student",
      legacyRole: "estudiante",
      course,
      curso: course,
      status: "Activo",
      active: true,
      registeredAt: new Date().toISOString(),
      importedBy: state.email || state.rut || "",
      importedByName: state.name || "Docente"
    });
  });

  return {
    fileName,
    course,
    totalRows: nonEmptyRows.length,
    validStudents,
    invalidRows,
    duplicateCount,
    incompleteCount,
    existingCount
  };
}

function renderImportPreview() {
  if (!els.importPreviewPanel || !els.importPreviewSummary || !els.importPreviewBody) return;
  const preview = state.importPreview;
  els.importPreviewBody.innerHTML = "";
  els.importBtn.disabled = !preview || !preview.validStudents.length;

  if (!preview) {
    els.importPreviewPanel.hidden = true;
    return;
  }

  els.importPreviewPanel.hidden = false;
  const errorCount = preview.invalidRows.length;
  els.importPreviewSummary.innerHTML = `
    <div><strong>${preview.totalRows}</strong><span>filas detectadas</span></div>
    <div><strong>${preview.validStudents.length}</strong><span>listas para importar</span></div>
    <div><strong>${preview.duplicateCount}</strong><span>duplicados</span></div>
    <div><strong>${preview.incompleteCount}</strong><span>incompletos</span></div>
    <div><strong>${errorCount}</strong><span>con observaciones</span></div>
  `;

  [...preview.validStudents.slice(0, 5).map(student => ({
    rut: maskRut(student.rut),
    name: student.name,
    status: "Listo"
  })), ...preview.invalidRows.slice(0, Math.max(0, 5 - Math.min(preview.validStudents.length, 5))).map(row => ({
    rut: maskRut(row.rut),
    name: row.name || "-",
    status: row.message
  }))].forEach(row => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${row.rut}</td>
      <td>${row.name}</td>
      <td>${row.status}</td>
    `;
    els.importPreviewBody.appendChild(tr);
  });

  if (errorCount && preview.validStudents.length) {
    showImportValidation(`Se importarÃ¡n ${preview.validStudents.length} estudiantes. Hay ${errorCount} registros con observaciones que no se importarÃ¡n.`);
  } else if (errorCount && !preview.validStudents.length) {
    showImportValidation("Todos los registros tienen observaciones. Revisa el archivo antes de importar.");
  }
}

async function importValidatedStudents(reason = "") {
  const preview = state.importPreview;
  if (!preview?.validStudents.length) return;
  const course = preview.course;

  els.importBtn.disabled = true;
  els.importBtn.textContent = `Importando ${preview.validStudents.length} estudiantes...`;

  try {
    if (state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      for (const student of preview.validStudents) {
        const userDocRef = firestore.doc(db, "users", student.email);
        await firestore.setDoc(userDocRef, {
          ...student,
          registeredAt: firestore.serverTimestamp()
        });
      }
    } else {
      const existing = state.allStudents || [];
      state.allStudents = [...existing, ...preview.validStudents];
    }

    const now = new Date().toISOString();
    saveLastImportSummary({
      course,
      fileName: preview.fileName,
      importedCount: preview.validStudents.length,
      errorCount: preview.invalidRows.length,
      duplicateCount: preview.duplicateCount,
      incompleteCount: preview.incompleteCount,
      performedAt: now
    });
    await writeAdminActionLog({
      storyId: "",
      storyTitle: `Importación curso ${course}`,
      originalAuthorId: "",
      originalAuthorName: `${preview.validStudents.length} estudiantes`,
      courseId: course,
      previousStatus: "import",
      action: "import_course",
      performedByRole: state.role || "teacher",
      performedByName: state.name || "Docente",
      performedById: state.email || state.rut || "",
      performedAt: now,
      reason: reason || `Archivo: ${preview.fileName}. Observaciones: ${preview.invalidRows.length}`,
      votesCount: 0,
      averageRating: 0
    });

    if (state.driveUploadEndpoint) {
      try {
        await fetch(state.driveUploadEndpoint, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ 
            action: "createFolder", 
            course,
            studentsList: preview.validStudents
          })
        });
        console.log(`PeticiÃ³n enviada a Drive para crear/verificar la carpeta del curso ${course} y subir la lista`);
      } catch (err) {
        console.error("Error al crear carpeta en Drive:", err);
      }
    }

    els.importSuccessMessage.textContent = preview.invalidRows.length
      ? `Se importaron ${preview.validStudents.length} estudiantes en el curso ${course}. Hay ${preview.invalidRows.length} registros con observaciones.`
      : `Lista importada correctamente. Se registraron ${preview.validStudents.length} estudiantes en el curso ${course}.`;
    els.importSuccessMessage.hidden = false;
    els.uploadExcelForm.reset();
    state.selectedExcelFile = null;
    state.importPreview = null;
    els.selectedExcelFile.textContent = "Sin archivo seleccionado";
    renderImportPreview();
    await loadStudentsList();
    await loadAdminActionLog();
    updateTeacherDashboardMetrics();
  } catch (error) {
    console.error("Error al importar estudiantes:", error);
    showImportValidation("No se pudo importar la lista. Revisa tu conexiÃ³n o intenta nuevamente.");
  } finally {
    els.importBtn.disabled = !state.importPreview?.validStudents?.length;
    els.importBtn.textContent = "Confirmar importaciÃ³n";
    updateCourseSummary();
  }
}

function clearImportMessages() {
  if (els.importValidationMessage) {
    els.importValidationMessage.hidden = true;
    els.importValidationMessage.textContent = "";
  }
  if (els.importSuccessMessage) {
    els.importSuccessMessage.hidden = true;
  }
}

function showImportValidation(message) {
  if (!els.importValidationMessage) return;
  els.importValidationMessage.textContent = message;
  els.importValidationMessage.hidden = false;
}

function isValidSpreadsheetFile(file) {
  return /\.(xlsx|xls|csv)$/i.test(file.name || "");
}

function handleCourseSelectionChange() {
  updateCourseSummary();
  if (state.selectedExcelFile) buildImportPreview();
}

function saveLastImportSummary(summary) {
  localStorage.setItem(`last_import_${summary.course}`, JSON.stringify(summary));
}

function getLastImportSummary(course) {
  if (!course) return null;
  try {
    return JSON.parse(localStorage.getItem(`last_import_${course}`) || "null");
  } catch {
    return null;
  }
}

function maskRut(rut = "") {
  const value = String(rut);
  if (value.length <= 5) return value;
  const [body, dv] = value.split("-");
  return `${body.slice(0, Math.max(2, body.length - 4))}.**-${dv || ""}`;
}

async function loadXLSXLibrary() {
  if (window.XLSX) return window.XLSX;
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
    script.onload = () => resolve(window.XLSX);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function readExcelFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(new Uint8Array(e.target.result));
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}


function handleFileChange(event) {
  const [file] = event.target.files;
  state.selectedFile = file || null;
  els.selectedFile.textContent = file ? `${file.name} · ${formatBytes(file.size)}` : "Sin archivo seleccionado";
}

async function saveStory(event) {
  event.preventDefault();
  if (!state.name) {
    showLoginDialog();
    return;
  }

  const title = els.storyTitle.value.trim();
  const body = els.storyBody.value.trim();
  if (!title || !body) return;

  els.saveBtn.disabled = true;
  els.saveBtn.textContent = "Guardando...";

  try {
    const authorRole = getCanonicalRole() || "student";
    const story = {
      id: crypto.randomUUID(),
      title,
      body,
      author: state.name,
      authorRole,
      authorTitle: getFixedRoleTitle(authorRole),
      authorId: state.email || state.rut || state.name,
      authorEmail: state.email || "",
      authorEquippedFrame: isStudentRole() ? (state.studentStats?.equippedFrame || "") : "",
      authorEquippedTitleEffect: isStudentRole() ? (state.studentStats?.equippedTitleEffect || "") : "",
      course: state.course || "",
      status: "published",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      publishedAt: new Date().toISOString(),
      oracleResults: Array.isArray(currentOracleResults) ? [...currentOracleResults] : [],
      fileName: state.selectedFile?.name || "",
      fileUrl: "",
      fileType: state.selectedFile?.type || "",
      fileSize: state.selectedFile?.size || 0,
      ratingSum: 0,
      ratingCount: 0,
      comments: []
    };

    if (isStudentRole()) {
      await loadPublicCollections();
      await processStoryChallenges(story);
      await awardStoryPublicationPergamins(story);
      await awardImprovedStoryPergamins(story);
    }

    if (state.firebase) {
      await saveStoryToCloud(story);
      await uploadStoryToDrive(story);
    } else {
      if (state.selectedFile) story.fileUrl = await readFileAsDataUrl(state.selectedFile);
      state.stories.unshift(story);
      persistLocalStories();
      renderStories();
      await uploadStoryToDrive(story);
    }

    clearForm();
    showSuccessCard();
  } catch (error) {
    alert("No se pudo guardar el cuento. Revisa la configuraciÃ³n de Firebase o intenta de nuevo.");
    console.error(error);
  } finally {
    els.saveBtn.disabled = false;
    els.saveBtn.textContent = "ðŸ“ Publicar cuento";
  }
}

async function saveStoryToCloud(story) {
  const { firestore } = state.firebase;
  const collectionRef = firestore.collection(firestore.getFirestore(), "stories");
  await firestore.addDoc(collectionRef, {
    ...story,
    createdAt: firestore.serverTimestamp()
  });
}

async function uploadStoryToDrive(story) {
  if (!state.driveUploadEndpoint) {
    console.info("Subida automÃ¡tica a Drive pendiente: falta driveUploadEndpoint en firebase-config.js.");
    return;
  }

  const payload = {
    action: "saveStory",
    title: story.title,
    body: story.body,
    author: story.author,
    course: story.course || story.curso || "",
    createdAt: story.createdAt,
    oracleResults: story.oracleResults || [],
    fileUrl: story.fileUrl || "",
    attachment: null
  };

  if (state.selectedFile) {
    const dataUrl = await readFileAsDataUrl(state.selectedFile);
    payload.attachment = {
      name: state.selectedFile.name,
      type: state.selectedFile.type || "application/octet-stream",
      dataUrl
    };
  }

  const response = await fetch(state.driveUploadEndpoint, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });

  if (response.type !== "opaque" && !response.ok) {
    throw new Error(`Drive upload failed: ${response.status}`);
  }
}

async function loadStories() {
  if (state.firebase) return;
  state.stories = JSON.parse(localStorage.getItem("stories_local") || "[]");
  renderStories();
  renderMyCuentos();
}

function listenForStories() {
  if (!state.firebase || !state.name || state.unsubscribeStories) return;
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  const storiesRef = firestore.collection(db, "stories");
  const storiesQuery = firestore.query(storiesRef, firestore.orderBy("createdAt", "desc"));
  state.unsubscribeStories = firestore.onSnapshot(storiesQuery, snapshot => {
    state.stories = snapshot.docs.map(doc => normalizeCloudStory(doc.id, doc.data()));
    if (hasAdminPermissions()) loadAdminDrafts();
    renderStories();
    renderMyCuentos();
    updateTeacherDashboardMetrics();
  }, error => {
    console.info("No se pudo escuchar la biblioteca de cuentos.", error);
    state.unsubscribeStories = null;
  });
}

function normalizeCloudStory(id, data) {
  const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString();
  return {
    id,
    ...data,
    createdAt,
    ratingSum: Number(data.ratingSum || 0),
    ratingCount: Number(data.ratingCount || 0),
    status: data.status || "published",
    course: data.course || data.curso || "",
    authorEquippedFrame: data.authorEquippedFrame || "",
    authorEquippedTitleEffect: data.authorEquippedTitleEffect || "",
    updatedAt: data.updatedAt || data.createdAt || createdAt,
    comments: Array.isArray(data.comments) ? data.comments : [],
    oracleResults: Array.isArray(data.oracleResults) ? data.oracleResults : []
  };
}

function renderStories() {
  els.storiesList.innerHTML = "";
  updateTeacherDashboardMetrics();
  const storiesToRender = getFilteredStories();
  if (!storiesToRender.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "TodavÃ­a no hay cuentos guardados.";
    els.storiesList.append(empty);
    return;
  }

  storiesToRender.forEach(story => {
    const node = els.storyTemplate.content.firstElementChild.cloneNode(true);
    applyStoryCardRewardClasses(node, story);
    node.querySelector("h3").textContent = story.title;
    const authorTitle = getStoryAuthorTitle(story);
    node.querySelector(".story-meta").innerHTML = `Autor/a: ${escapeHtml(story.author || "AnÃ³nimo")}${authorTitle ? ` â€” <span class="title-gradient">${escapeHtml(authorTitle)}</span>` : ""}`;
    const statusBadge = node.querySelector("[data-status-badge]");
    statusBadge.textContent = getStoryStatusLabel(story.status);
    statusBadge.dataset.status = story.status || "published";
    const courseValue = story.course || story.curso || "";
    const dateValue = story.updatedAt || story.createdAt || "";
    const courseNode = node.querySelector("[data-story-course]");
    const dateNode = node.querySelector("[data-story-date]");
    if (courseNode) {
      courseNode.textContent = courseValue;
      courseNode.closest("div").hidden = !courseValue;
    }
    if (dateNode) {
      const formattedDate = dateValue ? formatStoryDate(dateValue) : "";
      dateNode.textContent = formattedDate;
      dateNode.closest("div").hidden = !formattedDate;
    }
    node.querySelector("[data-story-votes]").textContent = String(story.ratingCount || 0);
    if (story.isAdminDraftRecord) {
      node.querySelector(".story-score-row")?.setAttribute("hidden", "true");
    } else {
      setupRatingChoices(node, story);
    }
    node.querySelector(".rating-summary").textContent = getRatingSummary(story);
    const oracleSummary = getOracleSummaryHtml(story.oracleResults);
    if (oracleSummary) {
      node.querySelector(".card-actions-row").insertAdjacentHTML("beforebegin", oracleSummary);
    }
    
    const readBtn = node.querySelector(".read-story-button");
    readBtn.addEventListener("click", event => {
      event.stopPropagation();
      openStoryDialog(story.id);
    });
    
    const infoBtn = node.querySelector(".info-story-button");
    const feedbackBtn = node.querySelector(".feedback-story-button");
    const reportBtn = node.querySelector(".report-story-button");
    const deleteBtn = node.querySelector(".delete-story-button");
    
    bindStoryAction(infoBtn, hasStaffPermissions() && !story.isAdminDraftRecord, event => {
      event.stopPropagation();
      openStoryInfoDialog(story.id);
    });
    bindStoryAction(feedbackBtn, hasStaffPermissions() && !hasAdminPermissions(), event => {
      event.stopPropagation();
      openFeedbackDialog(story.id);
    });
    bindStoryAction(reportBtn, hasStaffPermissions() && !hasAdminPermissions(), event => {
      event.stopPropagation();
      confirmAndReportStory(story.id);
    });
    bindStoryAction(deleteBtn, hasAdminPermissions() && !story.isAdminDraftRecord, event => {
      event.stopPropagation();
      confirmAndModerateStory(story.id, "delete");
    });
    
    node.addEventListener("click", () => openStoryDialog(story.id));
    node.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openStoryDialog(story.id);
      }
    });

    els.storiesList.append(node);
    requestAnimationFrame(() => node.classList.add("is-visible"));
  });
}

function openStoryDialog(storyId) {
  const story = getVisibleStoriesForDialogs().find(item => item.id === storyId);
  if (!story) return;

  els.storyDialog.dataset.storyId = storyId;
  const authorTitle = getStoryAuthorTitle(story);
  const dialogMeta = [`Autor/a: ${story.author || "AnÃ³nimo"}`];
  if (authorTitle) dialogMeta.push(authorTitle);
  if (story.course || story.curso) dialogMeta.push(`Curso: ${story.course || story.curso}`);
  dialogMeta.push(`Estado: ${getStoryStatusLabel(story.status)}`);
  els.dialogStoryMeta.textContent = dialogMeta.join(" · ");
  els.dialogStoryTitle.textContent = story.title;
  els.dialogStars.innerHTML = story.isAdminDraftRecord ? "" : renderStars(getAverageRating(story));
  els.dialogRatingSummary.textContent = story.isAdminDraftRecord ? "Borrador guardado, no publicado." : getRatingSummary(story);
  els.dialogStoryBody.textContent = story.body;
  els.dialogShareBtn.onclick = () => shareStory(story);
  
  const storyStatus = story.status || "published";
  bindStoryAction(els.dialogInfoBtn, hasStaffPermissions() && !story.isAdminDraftRecord, () => openStoryInfoDialog(story.id));
  bindStoryAction(els.dialogFeedbackBtn, hasStaffPermissions() && !hasAdminPermissions(), () => openFeedbackDialog(story.id));
  bindStoryAction(els.dialogReportBtn, hasStaffPermissions() && !hasAdminPermissions(), () => confirmAndReportStory(story.id));
  bindStoryAction(els.dialogGradeBtn, hasStaffPermissions() && !hasAdminPermissions(), () => openGradeDialog(story.id));
  bindStoryAction(els.dialogFeatureBtn, hasStaffPermissions() && !hasAdminPermissions(), () => toggleFeatureStory(story.id));
  bindStoryAction(els.dialogDeleteBtn, hasAdminPermissions() && !story.isAdminDraftRecord, () => confirmAndModerateStory(story.id, "delete"));
  
  els.dialogCommentInput.value = "";
  els.dialogCommentForm.hidden = Boolean(story.isAdminDraftRecord);
  renderDialogFile(story);
  renderDialogOracleResults(story);
  renderComments(story);
  els.storyDialog.showModal();
  scheduleReadReward(story);
}

function getSelectedDialogStory() {
  const storyId = els.storyDialog.dataset.storyId;
  return getVisibleStoriesForDialogs().find(item => item.id === storyId);
}

function renderDialogFile(story) {
  els.dialogStoryFile.innerHTML = "";
  if (!story.fileUrl || !story.fileName) return;
  const link = document.createElement("a");
  link.href = story.fileUrl;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = `Ver archivo: ${story.fileName}`;
  els.dialogStoryFile.append(link);
}

function renderDialogOracleResults(story) {
  const oracleSummary = getOracleSummaryHtml(story.oracleResults);
  if (oracleSummary) {
    els.dialogStoryFile.insertAdjacentHTML("beforeend", oracleSummary);
  }
}

function openStoryInfoDialog(storyId) {
  if (!hasStaffPermissions()) return;
  const story = state.stories.find(item => item.id === storyId);
  if (!story || !els.storyInfoDialog) return;
  const infoRows = [
    ["ID del cuento", story.id],
    ["TÃ­tulo", story.title || "Sin título"],
    ["Autor", story.author || "AnÃ³nimo"],
    ["Curso", story.course || story.curso || "Sin curso"],
    ["Estado", getStoryStatusLabel(story.status)],
    ["Fecha de creaciÃ³n", formatStoryDate(story.createdAt)],
    ["Ãšltima ediciÃ³n", formatStoryDate(story.updatedAt || story.createdAt)],
    ["Fecha de publicaciÃ³n", formatStoryDate(story.publishedAt || story.createdAt)],
    ["Creado por", story.author || story.createdBy || "Sin registro"],
    ["Publicado por", story.publishedBy || story.author || "Sin registro"],
    ["Ãšltima modificaciÃ³n por", story.updatedByName || story.hiddenByName || story.deletedByName || "Sin registro"],
    ["Votos", String(story.ratingCount || 0)],
    ["Promedio de estrellas", getAverageRating(story).toFixed(1)],
    ["Comentarios", String((story.comments || []).length)],
    ["RevisiÃ³n docente", story.teacherReview || story.hiddenReason || story.deletedReason || "Sin revisión registrada"]
  ];
  els.storyInfoContent.innerHTML = `
    <dl class="story-info-list">
      ${infoRows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value || "-"}</dd></div>`).join("")}
    </dl>
    <section class="teacher-review-box">
      <h3>Comentario del Docente administrador</h3>
      <p>${story.teacherReview || "Aún no hay comentario docente registrado para este cuento."}</p>
    </section>
  `;
  els.storyInfoDialog.showModal();
}

async function updateStoryStatus(storyId, nextStatus, actionLabel) {
  if (!hasStaffPermissions()) {
    alert("No tienes permisos para realizar esta acciÃ³n.");
    return;
  }
  const story = state.stories.find(item => item.id === storyId);
  if (!story) return;
  const previousStatus = story.status || "published";
  const update = {
    status: nextStatus,
    updatedAt: new Date().toISOString(),
    updatedBy: state.email || state.rut || "",
    updatedByName: state.name || "Docente administrador",
    reviewedAt: nextStatus === "approved" ? new Date().toISOString() : story.reviewedAt,
    reviewedBy: nextStatus === "approved" ? (state.email || state.rut || "") : story.reviewedBy
  };
  try {
    await writeAdminActionLog({
      ...getAuditPayload(story, nextStatus === "approved" ? "approve" : "restore", `Estado anterior: ${getStoryStatusLabel(previousStatus)}. Estado nuevo: ${getStoryStatusLabel(nextStatus)}.`),
      previousStatus
    });
    if (state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      await firestore.updateDoc(firestore.doc(db, "stories", story.id), {
        ...update,
        updatedAt: firestore.serverTimestamp(),
        reviewedAt: nextStatus === "approved" ? firestore.serverTimestamp() : update.reviewedAt
      });
    } else {
      Object.assign(story, update);
      persistLocalStories();
    }
    renderStories();
    updateTeacherDashboardMetrics();
    await loadAdminActionLog();
    alert(`${actionLabel} realizado correctamente.`);
  } catch (error) {
    console.error("No se pudo actualizar el estado del cuento:", error);
    alert("No se pudo actualizar el estado del cuento. Revisa tu conexiÃ³n o intenta nuevamente.");
  }
}

async function confirmAndReturnStory(storyId) {
  if (!hasStaffPermissions()) {
    alert("No tienes permisos para realizar esta acciÃ³n.");
    return;
  }
  const story = state.stories.find(item => item.id === storyId);
  if (!story || story.deleted) return;
  const result = await showConfirmDialog({
    title: "Devolver cuento para mejorar",
    message: "El cuento saldrÃ¡ de la biblioteca pÃºblica y quedarÃ¡ marcado para que el estudiante lo revise.",
    secondary: "La devoluciÃ³n quedarÃ¡ registrada en el historial administrativo.",
    confirmText: "Devolver cuento",
    requireReason: true
  });
  if (!result.confirmed) return;

  const previousStatus = story.status || "published";
  const audit = getAuditPayload(story, "return", result.reason);
  const update = {
    status: "returned",
    visibleToStudents: false,
    teacherReview: result.reason || "Revisar y mejorar el cuento.",
    returnedAt: audit.performedAt,
    returnedBy: audit.performedById,
    returnedByName: audit.performedByName,
    updatedAt: audit.performedAt,
    updatedBy: audit.performedById,
    updatedByName: audit.performedByName
  };

  try {
    await writeAdminActionLog({ ...audit, previousStatus });
    if (state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      await firestore.updateDoc(firestore.doc(db, "stories", story.id), {
        ...update,
        returnedAt: firestore.serverTimestamp(),
        updatedAt: firestore.serverTimestamp()
      });
    } else {
      Object.assign(story, update);
      persistLocalStories();
    }
    renderStories();
    renderMyCuentos();
    await loadAdminActionLog();
    alert("Cuento devuelto para mejorar. La acciÃ³n fue registrada.");
  } catch (error) {
    console.error("No se pudo devolver el cuento:", error);
    alert("No se pudo devolver el cuento. Revisa tu conexiÃ³n o intenta nuevamente.");
  }
}

function renderComments(story) {
  const commentsList = els.dialogCommentsList;
  commentsList.innerHTML = "";
  const comments = Array.isArray(story.comments) ? story.comments : [];
  if (els.dialogCommentsCount) els.dialogCommentsCount.textContent = String(comments.length);

  if (!comments.length) {
    const empty = document.createElement("p");
    empty.className = "comment-empty";
    empty.textContent = "Todavia no hay comentarios. Se la primera persona en dejar una opinion lectora.";
    commentsList.append(empty);
  } else {
    comments.slice().reverse().forEach(comment => {
      const item = document.createElement("article");
      item.className = "comment-item";
      const meta = document.createElement("div");
      meta.className = "comment-meta";
      const author = document.createElement("strong");
      author.textContent = comment.author || "Anonimo";
      const date = document.createElement("span");
      date.textContent = comment.createdAt ? formatStoryDate(comment.createdAt) : "";
      const text = document.createElement("p");
      text.textContent = comment.text || "";
      meta.append(author, date);
      item.append(meta, text);
      commentsList.append(item);
    });
  }

}

function getFilteredStories() {
  if (hasStaffPermissions()) {
    let stories = hasAdminPermissions()
      ? [...state.stories, ...(state.adminDrafts || [])]
      : state.stories.filter(story => !story.deleted);
    const course = (els.storyCourseFilter?.value || "").trim().toLowerCase();
    const student = (els.storyStudentFilter?.value || "").trim().toLowerCase();
    const status = els.storyStatusFilter?.value || "all";
    const pendingOnly = Boolean(els.pendingOnlyFilter?.checked);

    stories = stories.filter(story => {
      const storyCourse = String(story.course || story.curso || "").toLowerCase();
      const author = String(story.author || "").toLowerCase();
      const storyStatus = story.status || "published";
      const matchesCourse = !course || storyCourse.includes(course);
      const matchesStudent = !student || author.includes(student);
      const matchesStatus = status === "all" || storyStatus === status;
      const matchesPending = !pendingOnly || storyStatus === "pending_review";
      return matchesCourse && matchesStudent && matchesStatus && matchesPending;
    });
    return sortStories(stories);
  } else {
    let stories = state.stories.filter(story => !story.deleted);
    stories = stories.filter(story => ["published", "approved"].includes(story.status || "published"));
    return sortStories(stories);
  }
}

function getVisibleStoriesForDialogs() {
  return hasAdminPermissions()
    ? [...state.stories, ...(state.adminDrafts || [])]
    : state.stories;
}

function sortStories(stories) {
  const sortMode = hasStaffPermissions() ? (els.storySortFilter?.value || "date") : "rating";
  return stories.sort((a, b) => {
    if (sortMode === "votes") return (b.ratingCount || 0) - (a.ratingCount || 0);
    if (sortMode === "rating") return getAverageRating(b) - getAverageRating(a);
    return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
  });
}

function bindStoryAction(button, shouldShow, handler) {
  if (!button) return;
  button.hidden = !shouldShow;
  button.disabled = !shouldShow;
  button.style.display = shouldShow ? "" : "none";
  button.onclick = shouldShow ? handler : null;
}

function getStoryStatusLabel(status = "published") {
  if (!hasStaffPermissions()) {
    const studentLabels = {
      draft: "Borrador",
      published: "Publicado",
      pending_review: "En revisión",
      approved: "Publicado",
      submitted: "Enviado",
      returned: "Devuelto para mejorar",
      hidden: "Necesita correcciÃ³n",
      deleted: "No disponible"
    };
    return studentLabels[status] || "Publicado";
  }
  const labels = {
    draft: "Borrador",
    published: "Publicado",
    pending_review: "Pendiente de revisión",
    approved: "Aprobado",
    submitted: "Enviado",
    returned: "Devuelto",
    hidden: "Oculto",
    deleted: "Eliminado"
  };
  return labels[status] || "Publicado";
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function cleanDisplayText(value = "") {
  let text = String(value || "");
  for (let index = 0; index < 2 && /Ã|Â|â/.test(text); index += 1) {
    try {
      text = decodeURIComponent(Array.from(text, char => {
        const code = char.charCodeAt(0);
        return code <= 255 ? `%${code.toString(16).padStart(2, "0")}` : encodeURIComponent(char);
      }).join(""));
    } catch (error) {
      break;
    }
  }
  return text
    .replaceAll("📜", PERGAMIN_ICON)
    .replaceAll("Ã", "Á")
    .replaceAll("Ã‰", "É")
    .replaceAll("Ã", "Í")
    .replaceAll("Ã“", "Ó")
    .replaceAll("Ãš", "Ú")
    .replaceAll("Ã‘", "Ñ")
    .replaceAll("Ãº", "ú")
    .replaceAll("Ã¡", "á")
    .replaceAll("Ã©", "é")
    .replaceAll("Ã­", "í")
    .replaceAll("Ã³", "ó")
    .replaceAll("Ã±", "ñ")
    .replaceAll("â€”", "—")
    .replaceAll("â€¢", "•")
    .replaceAll("â†’", "→")
    .replaceAll("âœ…", "✅")
    .replaceAll("â³", "⏳")
    .replaceAll("·", "·")
    .replaceAll("Â¡", "¡")
    .replaceAll("Â¿", "¿");
}

function getStoryOwnerKey(story = {}) {
  return String(story.authorId || story.authorEmail || story.ownerEmail || story.createdBy || story.email || story.author || "").toLowerCase();
}

function getStoryAuthorTitle(story = {}) {
  const fixedTitle = getFixedAuthorRoleTitle(story.authorRole || story.role || story.userRole);
  if (fixedTitle) return fixedTitle;
  return story.authorTitle || story.selectedTitle || story.studentTitle || story.unlockedTitle || "";
}

function getStoryAuthorFrame(story = {}) {
  if (isStoryOwnedByCurrentUser(story) && state.studentStats?.equippedFrame) {
    return state.studentStats.equippedFrame;
  }
  return story.authorEquippedFrame || story.equippedFrame || "";
}

function getStoryAuthorTitleEffect(story = {}) {
  if (isStoryOwnedByCurrentUser(story) && state.studentStats?.equippedTitleEffect) {
    return state.studentStats.equippedTitleEffect;
  }
  return story.authorEquippedTitleEffect || story.equippedTitleEffect || "";
}

function applyStoryCardRewardClasses(card, story = {}) {
  if (!card) return;
  const frame = getStoryAuthorFrame(story);
  const titleEffect = getStoryAuthorTitleEffect(story);
  card.className = card.className
    .split(/\s+/)
    .filter(className => className && !/^story-frame-/.test(className) && !/^story-effect-/.test(className))
    .join(" ");
  if (frame) {
    card.classList.add("story-card-personalized", `story-frame-${frame}`);
  }
  if (titleEffect) {
    card.classList.add("story-card-personalized", `story-effect-${titleEffect}`);
  }
}

function isStoryOwnedByCurrentUser(story = {}) {
  const userKeys = [state.email, state.rut, state.name].filter(Boolean).map(value => String(value).toLowerCase());
  const storyKeys = [
    story.authorId,
    story.authorEmail,
    story.ownerEmail,
    story.createdBy,
    story.email,
    story.author
  ].filter(Boolean).map(value => String(value).toLowerCase());
  return storyKeys.some(key => userKeys.includes(key));
}

function getDraftStoriesForCurrentUser() {
  if (!state.drafts || !state.drafts.length) return [];
  return state.drafts.map(draft => ({
    id: draft.id || "__draft__",
    title: draft.title || "Borrador sin título",
    body: draft.body || "",
      author: state.name || "Sin autor",
      authorId: state.email || state.rut || state.name,
      authorEmail: state.email || "",
      authorEquippedFrame: state.studentStats?.equippedFrame || "",
      authorEquippedTitleEffect: state.studentStats?.equippedTitleEffect || "",
      course: state.course || "",
    status: "draft",
    updatedAt: draft.updatedAt || new Date().toISOString(),
    oracleResults: Array.isArray(draft.oracleResults) ? draft.oracleResults : [],
    isDraftRecord: true
  }));
}

function getOracleSummaryHtml(oracleResults = []) {
  if (!Array.isArray(oracleResults) || !oracleResults.length) return "";
  return `
    <div class="story-oracle-summary" aria-label="Resultados del Oráculo usados">
      <strong>Oráculo del destino</strong>
      <div>
        ${oracleResults.map(item => `
          <span class="oracle-chip">
            <span aria-hidden="true">${escapeHtml(item.emoji || "âœ¦")}</span>
            ${escapeHtml(item.category || "Resultado")}: ${escapeHtml(item.name || "")}
          </span>
        `).join("")}
      </div>
    </div>
  `;
}

function formatStoryDate(dateValue) {
  if (!dateValue) return "Sin fecha";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  return date.toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" });
}

function getRankedStories() {
  return sortStories([...state.stories]);
}

function getAverageRating(story) {
  if (!story.ratingCount) return 0;
  return Math.round((story.ratingSum / story.ratingCount) * 2) / 2;
}

function getRatingSummary(story) {
  const average = getAverageRating(story).toFixed(1);
  const votes = story.ratingCount || 0;
  return `${average}/5 · ${votes} voto${votes === 1 ? "" : "s"}`;
}

function renderStars(value) {
  return [1, 2, 3, 4, 5].map(index => {
    const fill = Math.max(0, Math.min(1, value - index + 1)) * 100;
    return `<span class="star" aria-hidden="true"><span style="width:${fill}%">&#9733;</span>&#9734;</span>`;
  }).join("");
}

function setupRatingChoices(node, story) {
  const stars = node.querySelector(".stars-display");
  const options = node.querySelector(".rating-options");
  const savedRating = getLocalRating(story.id);

  stars.innerHTML = renderStars(getAverageRating(story));

  for (let value = 1; value <= 5; value += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "rating-choice";
    button.textContent = String(value);
    button.setAttribute("aria-label", `Dar ${value} estrella${value === 1 ? "" : "s"}`);
    button.classList.toggle("selected", savedRating === value);
    button.addEventListener("click", event => {
      event.stopPropagation();
      restartAnimation(options, "stars-pop");
      rateStory(story, value);
    });
    options.append(button);
  }
}

async function rateStory(story, rating) {
  if (isStudentRole() && isStoryOwnedByCurrentUser(story)) {
    alert("No puedes darte like a ti mismo para ganar Pergaminos.");
    return;
  }
  const previous = getLocalRating(story.id);
  const isFirstVote = !previous;
  story.ratingSum = (story.ratingSum || 0) - (previous || 0) + rating;
  story.ratingCount = (story.ratingCount || 0) + (isFirstVote ? 1 : 0);
  setLocalAction(story.id, "rating", rating);
  await persistStorySocial(story, {
    ratingSum: story.ratingSum,
    ratingCount: story.ratingCount
  });
  if (isStudentRole() && isStoryOwnedByCurrentUser(story)) {
    state.studentStats = refreshStudentStatsFromStories(state.studentStats || getEmptyStudentStats());
    persistStudentStats(state.studentStats);
  }
  if (isStudentRole() && isFirstVote && !isStoryOwnedByCurrentUser(story)) {
    await addPergaminTransaction({
      type: "earn",
      amount: 2,
      reason: "Like entregado a un compaÃ±ero",
      message: "Ganaste 2 📜 Pergaminos por apoyar el cuento de un compaÃ±ero.",
      relatedStoryId: story.id || "",
      actionKey: `rate:${getPergaminStoryKey(story)}`,
      dailyAction: "rate_story",
      dailyLimit: PERGAMIN_LIMITS.rate_story
    });
    await addPergaminTransactionForStudent(story.authorId || story.authorEmail, {
      amount: 3,
      reason: "Like recibido",
      message: "Tu cuento recibiÃ³ un like. Ganaste 3 📜 Pergaminos.",
      relatedStoryId: story.id || "",
      actionKey: `received-like:${getPergaminStoryKey(story)}:${getCurrentStudentId()}`,
      studentName: story.author || ""
    });
  }
  renderStories();
}

async function addComment(story, rawText) {
  const text = rawText.trim();
  if (!text) return;
  if (!state.name) {
    showLoginDialog();
    return;
  }
  if (isStudentRole() && isStoryOwnedByCurrentUser(story)) {
    alert("Puedes responder como autor, pero no ganas Pergaminos por comentar cuentos propios.");
  }

  const comment = {
    id: crypto.randomUUID(),
    author: state.name,
    text,
    createdAt: new Date().toISOString()
  };

  story.comments = [...(Array.isArray(story.comments) ? story.comments : []), comment];
  await persistStorySocial(story, { comments: story.comments });
  renderStories();
  if (els.storyDialog.open) {
    els.dialogCommentInput.value = "";
    renderComments(story);
  }
  if (isStudentRole() && !isStoryOwnedByCurrentUser(story) && isValidPergaminComment(text)) {
    await addPergaminTransaction({
      type: "earn",
      amount: 6,
      reason: "Comentario respetuoso",
      message: "Gracias por comentar con respeto. Ganaste 6 📜 Pergaminos.",
      relatedStoryId: story.id || "",
      actionKey: `comment:${getPergaminStoryKey(story)}`,
      dailyAction: "comment_story",
      dailyLimit: PERGAMIN_LIMITS.comment_story
    });
    await addPergaminTransactionForStudent(story.authorId || story.authorEmail, {
      amount: 4,
      reason: "Comentario recibido",
      message: "Tu cuento recibiÃ³ un comentario. Ganaste 4 📜 Pergaminos.",
      relatedStoryId: story.id || "",
      actionKey: `received-comment:${getPergaminStoryKey(story)}:${getCurrentStudentId()}`,
      studentName: story.author || ""
    });
  } else if (isStudentRole() && !isStoryOwnedByCurrentUser(story)) {
    showPergaminToast("Comentario publicado. Para ganar Pergaminos, escribe al menos 25 caracteres con una idea respetuosa.");
  }
}

async function persistStorySocial(story, data) {
  if (!state.firebase) {
    persistLocalStories();
    return;
  }

  const { firestore } = state.firebase;
  await firestore.updateDoc(firestore.doc(firestore.getFirestore(), "stories", story.id), data);
}

function getLocalActionKey(storyId, action) {
  return `story_${action}_${storyId}`;
}

function hasLocalAction(storyId, action) {
  return Boolean(localStorage.getItem(getLocalActionKey(storyId, action)));
}

function getLocalRating(storyId) {
  return Number(localStorage.getItem(getLocalActionKey(storyId, "rating")) || 0);
}

function setLocalAction(storyId, action, value) {
  localStorage.setItem(getLocalActionKey(storyId, action), String(value));
}

async function shareStory(story) {
  const shareText = `${story.title}\n\n${story.body}\n\nAutor/a: ${story.author || "AnÃ³nimo"}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: story.title, text: shareText, url: location.href });
    } else {
      await navigator.clipboard.writeText(`${shareText}\n\n${location.href}`);
      alert("Cuento copiado al portapapeles.");
    }
  } catch (error) {
    console.info("Compartir cancelado.", error);
  }
}

function clearForm() {
  els.storyForm.reset();
  state.selectedFile = null;
  state.editingDraftId = null;
  if (typeof currentOracleResults !== "undefined") {
    currentOracleResults = [];
    renderOracleResults();
  }
  els.selectedFile.textContent = "Sin archivo seleccionado";
  updateEditorDangerState();
  renderMyCuentos();
}

function showSuccessCard() {
  els.successCard.hidden = false;
  restartAnimation(els.successCard, "success-pop");
  els.successCard.scrollIntoView({ behavior: "smooth", block: "center" });
}

function hideSuccessCard() {
  els.successCard.hidden = true;
}

function restartAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function startPresence() {
  if (!state.name) {
    els.onlineCount.textContent = "1 online";
    return;
  }
  if (state.presenceTimer || state.unsubscribePresence) return;
  if (!state.firebase) {
    els.onlineCount.textContent = "1 online";
    return;
  }

  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  const visitorId = localStorage.getItem("story_visitor_id") || crypto.randomUUID();
  localStorage.setItem("story_visitor_id", visitorId);
  const presenceRef = firestore.doc(db, "presence", visitorId);

  const heartbeat = async () => {
    try {
      await firestore.setDoc(presenceRef, {
        name: state.name || "Visitante",
        lastSeen: firestore.serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.info("No se pudo actualizar presencia.", error);
    }
  };

  heartbeat();
  state.presenceTimer = setInterval(heartbeat, 25000);

  const presenceRefCollection = firestore.collection(db, "presence");
  state.unsubscribePresence = firestore.onSnapshot(presenceRefCollection, snapshot => {
    const now = Date.now();
    const active = snapshot.docs.filter(doc => {
      const date = doc.data().lastSeen?.toDate?.();
      return date && now - date.getTime() < 90000;
    }).length;
    els.onlineCount.textContent = `${Math.max(active, 1)} online`;
  }, error => {
    console.info("No se pudo escuchar presencia.", error);
    state.unsubscribePresence = null;
  });
}

function persistLocalStories() {
  localStorage.setItem("stories_local", JSON.stringify(state.stories));
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes = 0) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}

function sanitizeFileName(fileName) {
  return fileName.replace(/[^a-z0-9._-]/gi, "_").toLowerCase();
}


async function confirmAndDeleteStory(storyId) {
  return confirmAndModerateStory(storyId, "delete");
}

async function confirmAndModerateStory(storyId, action = "delete") {
  if (action === "delete" && !hasAdminPermissions()) {
    alert("Solo administradores pueden eliminar cuentos.");
    return;
  }
  if (!hasStaffPermissions()) {
    alert("No tienes permisos para realizar esta acciÃ³n.");
    return;
  }

  const story = state.stories.find(item => item.id === storyId);
  if (!story || story.deleted) {
    alert("No se pudo encontrar el cuento seleccionado.");
    return;
  }

  const isDelete = action === "delete";
  const reinforced = isDelete && requiresReinforcedConfirmation(story);
  const result = await showConfirmDialog({
    title: isDelete ? "Confirmar eliminaciÃ³n" : "Ocultar cuento",
    message: isDelete
      ? "Esta acciÃ³n marcarÃ¡ el cuento como eliminado y lo retirarÃ¡ de la biblioteca visible."
      : "Esta acciÃ³n ocultarÃ¡ el cuento para estudiantes sin perder la evidencia pedagÃ³gica.",
    secondary: isDelete
      ? "Verifica que seleccionaste el cuento correcto. Esta acciÃ³n quedarÃ¡ registrada en el historial administrativo."
      : "El cuento quedarÃ¡ disponible para revisión docente y la acciÃ³n se registrarÃ¡ en el historial administrativo.",
    confirmText: isDelete ? "SÃ­, eliminar cuento" : "Ocultar cuento",
    requirePhrase: reinforced,
    requireReason: isDelete ? reinforced : true
  });
  if (!result.confirmed) return;

  try {
    if (isDelete) {
      await softDeleteStory(story, result.reason);
    } else {
      await hideStory(story, result.reason);
    }

    if (els.storyDialog.open && els.storyDialog.dataset.storyId === storyId) {
      els.storyDialog.close();
    }
    renderStories();
    renderMyCuentos();
    await loadAdminActionLog();
    alert(isDelete
      ? "Cuento eliminado correctamente. La acciÃ³n fue registrada en el historial administrativo."
      : "Cuento ocultado correctamente. Ya no serÃ¡ visible para los estudiantes.");
  } catch (error) {
    console.error("Error al moderar el cuento:", error);
    alert("No se pudo eliminar el cuento. Revisa tu conexiÃ³n o intenta nuevamente.");
  }
}

function canHideStory(story) {
  return !story.deleted && !["hidden", "deleted", "draft"].includes(story.status || "published");
}

function requiresReinforcedConfirmation(story) {
  return ["published", "approved", "pending_review"].includes(story.status || "published")
    || Number(story.ratingCount || 0) > 0
    || (Array.isArray(story.comments) && story.comments.length > 0)
    || Boolean(story.course || story.curso)
    || story.author !== state.name;
}

function getAuditPayload(story, action, reason) {
  return {
    storyId: story.id,
    storyTitle: story.title || "Sin título",
    originalAuthorId: story.authorId || story.authorEmail || "",
    originalAuthorName: story.author || "AnÃ³nimo",
    courseId: story.course || story.curso || "",
    previousStatus: story.status || "published",
    action,
    performedByRole: state.role || "teacher",
    performedByName: state.name || "Docente",
    performedById: state.email || state.rut || "",
    performedAt: new Date().toISOString(),
    reason: reason || "Sin motivo indicado",
    votesCount: Number(story.ratingCount || 0),
    averageRating: getAverageRating(story)
  };
}

async function writeAdminActionLog(payload) {
  const localLogs = JSON.parse(localStorage.getItem("admin_action_logs") || "[]");
  localLogs.unshift({ ...payload, id: crypto.randomUUID() });
  localStorage.setItem("admin_action_logs", JSON.stringify(localLogs.slice(0, 50)));

  if (!state.firebase) return;
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  await firestore.addDoc(firestore.collection(db, "adminActionLogs"), {
    ...payload,
    performedAt: firestore.serverTimestamp()
  });
}

async function softDeleteStory(story, reason) {
  const audit = getAuditPayload(story, "delete", reason);
  const update = {
    deleted: true,
    deletedAt: audit.performedAt,
    deletedBy: audit.performedById,
    deletedByName: audit.performedByName,
    deletedByRole: audit.performedByRole,
    deletedReason: audit.reason,
    deleteReason: audit.reason,
    status: "deleted",
    visible: false,
    visibleToStudents: false,
    updatedAt: audit.performedAt
  };

  await writeAdminActionLog(audit);
  if (state.firebase) {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    await firestore.updateDoc(firestore.doc(db, "stories", story.id), {
      ...update,
      deletedAt: firestore.serverTimestamp(),
      updatedAt: firestore.serverTimestamp()
    });
  } else {
    Object.assign(story, update);
    persistLocalStories();
  }

  // Notificar a Google Drive para eliminar el documento
  if (state.driveUploadEndpoint) {
    try {
      fetch(state.driveUploadEndpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "deleteStory",
          course: story.course || story.curso || "",
          title: story.title,
          author: story.author
        })
      });
      console.log(`PeticiÃ³n enviada a Drive para borrar el cuento ${story.title}`);
    } catch (err) {
      console.error("Error al notificar a Drive sobre la eliminaciÃ³n:", err);
    }
  }
}

async function hideStory(story, reason) {
  const audit = getAuditPayload(story, "hide", reason);
  const update = {
    status: "hidden",
    hidden: true,
    hiddenAt: audit.performedAt,
    hiddenBy: audit.performedById,
    hiddenByName: audit.performedByName,
    hiddenReason: audit.reason,
    visibleToStudents: false,
    updatedAt: audit.performedAt
  };

  await writeAdminActionLog(audit);
  if (state.firebase) {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    await firestore.updateDoc(firestore.doc(db, "stories", story.id), {
      ...update,
      hiddenAt: firestore.serverTimestamp(),
      updatedAt: firestore.serverTimestamp()
    });
  } else {
    Object.assign(story, update);
    persistLocalStories();
  }
}

function showConfirmDialog({ title, message, secondary = "", confirmText = "Confirmar", requirePhrase = false, phraseExpected = "ELIMINAR", requireReason = false }) {
  if (!els.confirmDialog) return Promise.resolve({ confirmed: confirm(message), reason: "" });
  els.confirmDialogTitle.textContent = title;
  els.confirmDialogMessage.textContent = message;
  els.confirmDialogSecondary.textContent = secondary;
  els.confirmDialogSecondary.hidden = !secondary;
  els.confirmAcceptBtn.textContent = confirmText;
  els.confirmReasonGroup.hidden = !requireReason;
  els.confirmReasonSelect.value = "";
  els.confirmReasonOther.value = "";
  els.confirmReasonOtherWrap.hidden = true;
  els.confirmPhraseGroup.hidden = !requirePhrase;
  if (els.confirmPhraseExpected) els.confirmPhraseExpected.textContent = phraseExpected;
  els.confirmPhraseInput.value = "";
  els.confirmDialog.dataset.requirePhrase = requirePhrase ? "true" : "false";
  els.confirmDialog.dataset.requireReason = requireReason ? "true" : "false";
  els.confirmDialog.dataset.phraseExpected = phraseExpected;
  updateConfirmAcceptState();

  return new Promise(resolve => {
    const cleanup = result => {
      els.confirmAcceptBtn.removeEventListener("click", onAccept);
      els.confirmCancelBtn.removeEventListener("click", onCancel);
      els.confirmDialog.removeEventListener("cancel", onCancel);
      if (els.confirmDialog.open) els.confirmDialog.close();
      resolve(result);
    };
    const onAccept = () => cleanup({
      confirmed: true,
      reason: getConfirmReason()
    });
    const onCancel = event => {
      event?.preventDefault?.();
      cleanup({ confirmed: false, reason: "" });
    };
    els.confirmAcceptBtn.addEventListener("click", onAccept, { once: true });
    els.confirmCancelBtn.addEventListener("click", onCancel, { once: true });
    els.confirmDialog.addEventListener("cancel", onCancel, { once: true });
    els.confirmDialog.showModal();
    setTimeout(() => els.confirmCancelBtn.focus(), 0);
  });
}

function updateConfirmAcceptState() {
  if (!els.confirmAcceptBtn || !els.confirmPhraseInput) return;
  const requiresPhrase = els.confirmDialog?.dataset.requirePhrase === "true";
  const requiresReason = els.confirmDialog?.dataset.requireReason === "true";
  const expected = els.confirmDialog?.dataset.phraseExpected || "ELIMINAR";
  const phraseOk = !requiresPhrase || els.confirmPhraseInput.value.trim() === expected;
  const selectedReason = els.confirmReasonSelect?.value || "";
  const reasonOk = !requiresReason || (selectedReason && (selectedReason !== "Otro motivo" || Boolean(els.confirmReasonOther?.value.trim())));
  els.confirmAcceptBtn.disabled = !phraseOk || !reasonOk;
}

function getConfirmReason() {
  const selected = els.confirmReasonSelect?.value || "";
  if (selected === "Otro motivo") return els.confirmReasonOther.value.trim() || selected;
  return selected;
}

// ================= LÃ“GICA DE TEMA ==================
const THEME_COOLDOWN_MINUTES = 30;

function initTheme() {
  const currentTheme = localStorage.getItem("app_theme") || "pink";
  if (currentTheme === "blue") {
    document.body.classList.add("theme-blue");
  }
  updateThemeUI();
  
  els.themePink.addEventListener("click", () => switchTheme("pink"));
  els.themeBlue.addEventListener("click", () => switchTheme("blue"));
  
  setInterval(updateThemeUI, 60000);
}

function switchTheme(theme) {
  const lastChange = localStorage.getItem("app_theme_last_change");
  if (lastChange) {
    const elapsed = Date.now() - parseInt(lastChange, 10);
    if (elapsed < THEME_COOLDOWN_MINUTES * 60 * 1000) {
      alert("Debes esperar 30 minutos antes de volver a cambiar el color.");
      return;
    }
  }
  
  if (theme === "blue") {
    document.body.classList.add("theme-blue");
  } else {
    document.body.classList.remove("theme-blue");
  }
  
  localStorage.setItem("app_theme", theme);
  localStorage.setItem("app_theme_last_change", Date.now().toString());
  updateThemeUI();
}

function updateThemeUI() {
  const lastChange = localStorage.getItem("app_theme_last_change");
  let canChange = true;
  
  if (lastChange) {
    const elapsed = Date.now() - parseInt(lastChange, 10);
    const remainingMs = (THEME_COOLDOWN_MINUTES * 60 * 1000) - elapsed;
    if (remainingMs > 0) {
      canChange = false;
      const remainingMins = Math.ceil(remainingMs / 60000);
      els.themeCooldown.textContent = `(Espera ${remainingMins} min)`;
      els.themeCooldown.hidden = false;
    } else {
      els.themeCooldown.hidden = true;
    }
  } else {
    els.themeCooldown.hidden = true;
  }
  
  els.themePink.disabled = !canChange;
  els.themeBlue.disabled = !canChange;
}


// ================= LÃ“GICA DE ELIMINACIÃ“N DE ESTUDIANTES ==================

window.deleteStudent = async function(email) {
  if (!hasStaffPermissions()) {
    alert("Solo docentes administradores pueden desactivar estudiantes.");
    return;
  }
  const result = await showConfirmDialog({
    title: "Desactivar estudiante",
    message: "Esta accion desactivara al estudiante seleccionado y bloqueara su acceso sin borrar su registro.",
    secondary: "Esta accion quedara registrada en el historial administrativo. Revisa el caso antes de una eliminacion definitiva.",
    confirmText: "Desactivar estudiante",
    requireReason: true
  });
  if (!result.confirmed) {
    return;
  }

  if (!state.firebase) return;
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  const { doc, updateDoc } = firestore;

  try {
    await writeAdminActionLog({
      storyId: "",
      storyTitle: "Desactivar estudiante",
      originalAuthorId: email,
      originalAuthorName: email,
      courseId: "",
      previousStatus: "active",
      action: "deactivate_student",
      performedByRole: state.role || "teacher_admin",
      performedByName: state.name || "Docente administrador",
      performedById: state.email || state.rut || "",
      performedAt: new Date().toISOString(),
      reason: result.reason || "Sin motivo indicado",
      votesCount: 0,
      averageRating: 0
    });
    const userRef = doc(db, "users", email);
    await updateDoc(userRef, {
      status: "Bloqueado",
      disabled: true,
      disabledAt: new Date().toISOString(),
      disabledBy: state.email || state.rut || "",
      disabledByName: state.name || "Docente administrador"
    });
    alert("Estudiante desactivado correctamente. La accion fue registrada en el historial administrativo.");
    await loadStudentsList();
    await loadAdminActionLog();
  } catch (error) {
    console.error("Error al desactivar estudiante:", error);
    alert("Hubo un error al desactivar el estudiante: " + error.message);
  }
};

window.viewStudentDetails = function(email) {
  if (!hasStaffPermissions()) return;
  const student = (state.allStudents || []).find(item => item.email === email);
  if (!student) {
    alert("No se encontrÃ³ el estudiante seleccionado.");
    return;
  }
  alert([
    `Nombre: ${student.name || "-"}`,
    `Curso: ${student.course || student.curso || "-"}`,
    `RUT: ${maskRut(student.rut)}`,
    `Correo generado: ${student.email || "-"}`,
    `Estado: ${student.status || "Activo"}`,
    `Activo: ${student.active === false || student.disabled ? "No" : "SÃ­"}`
  ].join("\n"));
};

window.deleteFilteredCourse = async function() {
  if (!canRunCriticalAdminActions()) {
    alert("Solo administradores pueden borrar cursos.");
    return;
  }
  const nivel = document.querySelector("#filterNivel").value;
  const letra = document.querySelector("#filterLetra").value;
  
  if (nivel === "Todos" || letra === "Todas") {
    alert("Selecciona nivel y letra antes de borrar un curso. Esta acciÃ³n requiere un curso especÃ­fico.");
    return;
  }
  
  const cursoFilter = `${nivel !== "Todos" ? nivel : ""}${letra !== "Todas" ? letra : ""}`;
  
  const result = await showConfirmDialog({
    title: "Borrar curso seleccionado",
    message: `Esta acciÃ³n desactivarÃ¡ los estudiantes asociados al curso ${cursoFilter}; no se borrarÃ¡n documentos de Firebase.`,
    secondary: "Esta acciÃ³n quedarÃ¡ registrada en el historial administrativo y bloquearÃ¡ el acceso estudiantil del curso.",
    confirmText: "Borrar curso seleccionado",
    requirePhrase: true,
    phraseExpected: `BORRAR ${cursoFilter}`,
    requireReason: true
  });
  if (!result.confirmed) {
    return;
  }
  
  if (!state.firebase) return;
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  const { collection, getDocs, writeBatch } = firestore;
  
  try {
    const usersRef = collection(db, "users");
    const querySnapshot = await getDocs(usersRef);
    
    const batch = writeBatch(db);
    let count = 0;
    
    querySnapshot.forEach((doc) => {
      const student = doc.data();
      const curso = student.course || student.curso || "";
      let matchesNivel = nivel === "Todos";
      let matchesLetra = letra === "Todas";
      
      if (nivel !== "Todos") {
        matchesNivel = curso.startsWith(nivel);
      }
      if (letra !== "Todas") {
        matchesLetra = curso.endsWith(letra);
      }
      
      if (getCanonicalRole(student.role) === "student" && matchesNivel && matchesLetra) {
        batch.update(doc.ref, {
          active: false,
          status: "Bloqueado",
          disabled: true,
          disabledAt: new Date().toISOString(),
          disabledBy: state.email || state.rut || "",
          disabledByName: state.name || "Administrador",
          disabledReason: result.reason || "Curso desactivado"
        });
        count++;
      }
    });
    
    if (count > 0) {
      await writeAdminActionLog({
        storyId: "",
        storyTitle: "Borrar curso seleccionado",
        originalAuthorId: "",
        originalAuthorName: `${count} estudiantes`,
        courseId: cursoFilter,
        previousStatus: "active",
        action: "delete_course",
        performedByRole: state.role || "teacher",
        performedByName: state.name || "Docente",
        performedById: state.email || state.rut || "",
        performedAt: new Date().toISOString(),
        reason: result.reason || "Sin motivo indicado",
        votesCount: 0,
        averageRating: 0
      });
      await batch.commit();
      alert(`Se desactivaron correctamente ${count} estudiantes. La acciÃ³n fue registrada en el historial administrativo.`);
      await loadStudentsList(); // Refrescar lista
      await loadAdminActionLog();
    } else {
      alert("No se encontraron estudiantes para este filtro.");
    }
  } catch (error) {
    console.error("Error al eliminar curso:", error);
    alert("Hubo un error al eliminar el curso: " + error.message);
  }
};

document.querySelector("#deleteCourseBtn").addEventListener("click", deleteFilteredCourse);

// ================= LÃ“GICA DEL ORÃCULO MODAL ==================

const openOracleBtn = document.getElementById("openOracleBtn");
const closeOracleBtn = document.getElementById("closeOracleBtn");
const oracleModal = document.getElementById("oracleModal");

if (openOracleBtn) {
  openOracleBtn.addEventListener("click", () => {
    if (!oracleModal) return;
    oracleModal.removeAttribute("hidden");
    // Al abrir recargamos el iframe para que la animaciÃ³n inicial empiece
    const iframe = document.querySelector(".oracle-iframe");
    if (iframe) {
      iframe.src = iframe.dataset.src || "or_culo_de_historias_3d.html";
    }
  });
}

if (closeOracleBtn) {
  closeOracleBtn.addEventListener("click", () => {
    oracleModal.setAttribute("hidden", "true");
  });
}

// Cerrar si hace clic fuera del contenido
if (oracleModal) {
  oracleModal.addEventListener("click", (e) => {
    if (e.target === oracleModal) {
      oracleModal.setAttribute("hidden", "true");
    }
  });
}

// ================= LÃ“GICA DE BORRADOR Y RESULTADOS DEL ORÃCULO ==================

const saveDraftBtn = document.getElementById("saveDraftBtn");
const oracleResultsList = document.getElementById("oracleResultsList");

// Arreglo temporal para guardar los resultados del orÃ¡culo en la sesión actual
let currentOracleResults = [];

// Escuchar los mensajes que vienen desde el iframe del Oráculo
window.addEventListener("message", (event) => {
  if (event.data && event.data.type === 'ORACLE_RESULT') {
    const payload = event.data.payload;
    currentOracleResults.push(payload);
    renderOracleResults();
    awardOraclePergamins();
  }
});

function renderOracleResults() {
  if (!oracleResultsList) return;
  if (currentOracleResults.length === 0) {
    oracleResultsList.innerHTML = `<li class="empty-msg">Aún no has lanzado el dado mÃ¡gico. Â¡Presiona el botÃ³n para inspirarte!</li>`;
    return;
  }
  
  oracleResultsList.innerHTML = currentOracleResults.map(item => `
    <li class="oracle-result-card">
      <div class="oracle-result-emoji">${item.emoji}</div>
      <div class="oracle-result-info">
        <span class="oracle-result-cat">${item.category}</span>
        <span class="oracle-result-name">${item.name}</span>
      </div>
    </li>
  `).join("");
}

// Guardar borrador en Firebase Firestore
if (saveDraftBtn) {
  saveDraftBtn.addEventListener("click", async () => {
    if (!state.email) {
      alert("Debes iniciar sesión para guardar un borrador en la nube.");
      return;
    }
    const title = els.storyTitle ? els.storyTitle.value : "";
    const body = els.storyBody ? els.storyBody.value : "";
    
    const draft = {
      title,
      body,
      author: state.name,
      authorId: state.email || state.rut || state.name,
      authorEmail: state.email || "",
      authorEquippedFrame: state.studentStats?.equippedFrame || "",
      authorEquippedTitleEffect: state.studentStats?.equippedTitleEffect || "",
      course: state.course || "",
      status: "draft",
      oracleResults: currentOracleResults,
      updatedAt: new Date().toISOString()
    };
    
    if (state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      try {
        const draftsRef = firestore.collection(db, "users", state.email, "drafts");
        let draftRef;
        if (state.editingDraftId) {
          draftRef = firestore.doc(db, "users", state.email, "drafts", state.editingDraftId);
        } else {
          draftRef = firestore.doc(draftsRef); // genera id automÃ¡tico
          state.editingDraftId = draftRef.id;
        }
        draft.id = state.editingDraftId;
        
        await firestore.setDoc(draftRef, draft);
        
        // Actualizar array local
        const existingIdx = state.drafts.findIndex(d => d.id === draft.id);
        if (existingIdx >= 0) {
          state.drafts[existingIdx] = draft;
        } else {
          state.drafts.push(draft);
        }
        
        alert("Â¡Borrador guardado exitosamente en tu nube personal!");
        await awardDraftPergamins(draft);
        clearForm(); // El requerimiento pide limpiar la mesa
        showView("miscuentos");
        setTimeout(renderMyCuentos, 0);
      } catch (error) {
        console.error("Error guardando borrador en la nube:", error);
        alert("Error al guardar en la nube. Revisa tu conexiÃ³n.");
      }
    } else {
      // Manejo local
      draft.id = state.editingDraftId || "local_" + Date.now();
      state.editingDraftId = draft.id;
      const existingIdx = state.drafts.findIndex(d => d.id === draft.id);
      if (existingIdx >= 0) {
        state.drafts[existingIdx] = draft;
      } else {
        state.drafts.push(draft);
      }
      alert("Â¡Borrador guardado localmente!");
      await awardDraftPergamins(draft);
      clearForm();
      showView("miscuentos");
      setTimeout(renderMyCuentos, 0);
    }
  });
}

window.loadDraftFromCloud = async function() {
  if (!state.email || !state.firebase) return;
  
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  
  try {
    const draftsRef = firestore.collection(db, "users", state.email, "drafts");
    const snapshot = await firestore.getDocs(draftsRef);
    
    state.drafts = [];
    if (!snapshot.empty) {
      snapshot.forEach(doc => {
        const draft = doc.data();
        draft.id = doc.id;
        state.drafts.push(draft);
      });
      console.log("Borradores cargados desde la nube:", state.drafts.length);
    }
  } catch (error) {
    console.error("Error cargando borrador desde la nube:", error);
  } finally {
    renderMyCuentos();
  }
};

// Limpiar borrador en la nube al crear "Nuevo"
if (els.newBtn) {
  els.newBtn.addEventListener("click", async () => {
    currentOracleResults = [];
    state.currentDraft = null;
    renderOracleResults();
    
    if (state.email && state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      try {
        const draftRef = firestore.doc(db, "users", state.email, "drafts", "main");
        await firestore.deleteDoc(draftRef);
      } catch (e) {
        console.error("No se pudo limpiar el borrador en la nube", e);
      }
    }
    renderMyCuentos();
  });
}

// ================= REVISOR DE ORTOGRAFÃA ==================

(function() {
  const spellCheckBtn    = document.getElementById('spellCheckBtn');
  const spellOverlay     = document.getElementById('spellOverlay');
  const storyBody        = document.getElementById('storyBody');
  const spellPopover     = document.getElementById('spellPopover');
  const spellSuggestions = document.getElementById('spellSuggestions');
  const spellKeepBtn     = document.getElementById('spellKeepBtn');
  const spellPopoverClose= document.getElementById('spellPopoverClose');
  const spellDetailsModal= document.getElementById('spellDetailsModal');
  const spellDetailsList = document.getElementById('spellDetailsList');
  const spellDetailsClose= document.getElementById('spellDetailsClose');
  const spellDetailsExit = document.getElementById('spellDetailsExit');

  if (!spellCheckBtn) return;

  // Estado del revisor
  let spellActive = false;
  let spellMatches = [];      // resultado de LanguageTool
  let decisions = [];         // { matchIndex, type: 'fixed'|'kept', original, result }
  let activeMatchIndex = null;
  let currentWord = null;     // span activo

  // ---- BOTÃ“N PRINCIPAL ----
  spellCheckBtn.addEventListener('click', async () => {
    if (spellActive) {
      exitSpellReviewMode();
      return;
    }
    await runSpellCheck();
  });

  // ---- LLAMADA A LANGUAGETOOL ----
  async function runSpellCheck() {
    const text = storyBody.value;
    if (!text.trim()) {
      alert('\u00A1Escribe algo en tu cuento antes de revisar!');
      return;
    }

    spellCheckBtn.textContent = '\u23F3 Revisando...';
    spellCheckBtn.classList.add('checking');
    spellCheckBtn.disabled = true;

    try {
      const res = await fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ text, language: 'es', enabledOnly: 'false' })
      });
      const data = await res.json();
      spellMatches = (data.matches || []).filter(m =>
        m.replacements && m.replacements.length > 0
      );
      decisions = [];
      await awardSpellCheckPergamins();

      if (spellMatches.length === 0) {
        spellCheckBtn.textContent = '\u2705 \u00A1Sin errores! Bien escrito.';
        spellCheckBtn.classList.remove('checking');
        spellCheckBtn.disabled = false;
        return;
      }

      renderOverlay(text);
      spellActive = true;
      spellCheckBtn.textContent = '\u270D\uFE0F Seguir escribiendo';
      spellCheckBtn.classList.remove('checking');
      spellCheckBtn.classList.add('has-details');
      spellCheckBtn.disabled = false;
    } catch (e) {
      spellCheckBtn.textContent = '\u26A0\uFE0F Sin conexi\u00F3n a revisi\u00F3n';
      spellCheckBtn.classList.remove('checking');
      spellCheckBtn.disabled = false;
    }
  }

  // ---- CONSTRUIR OVERLAY CON ERRORES MARCADOS ----
  function renderOverlay(text) {
    let html = '';
    let last = 0;
    const sorted = [...spellMatches].sort((a, b) => a.offset - b.offset);

    sorted.forEach((match, i) => {
      const decision = decisions.find(d => d.matchIndex === i);
      const plain = text.slice(last, match.offset);
      html += escHtml(plain);

      const word = text.slice(match.offset, match.offset + match.length);
      if (decision) {
        if (decision.type === 'fixed') {
          html += `<span class="spell-fixed-word">${escHtml(decision.result)}</span>`;
        } else {
          html += `<span class="spell-kept-word">${escHtml(word)}</span>`;
        }
      } else {
        html += `<span class="spell-error-word" data-idx="${i}" role="button" tabindex="0">${escHtml(word)}</span>`;
      }
      last = match.offset + match.length;
    });
    html += escHtml(text.slice(last));

    spellOverlay.innerHTML = html.replace(/\n/g, '<br>');
    spellOverlay.removeAttribute('hidden');
    storyBody.style.visibility = 'hidden';
  }

  function escHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  spellOverlay.addEventListener('click', event => {
    const word = event.target.closest?.('.spell-error-word');
    if (!word || !spellOverlay.contains(word)) return;
    event.preventDefault();
    event.stopPropagation();
    window._spellClick(word, Number(word.dataset.idx));
  });

  spellOverlay.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const word = event.target.closest?.('.spell-error-word');
    if (!word || !spellOverlay.contains(word)) return;
    event.preventDefault();
    event.stopPropagation();
    window._spellClick(word, Number(word.dataset.idx));
  });

  // ---- CLIC EN PALABRA ERRÃ“NEA ----
  window._spellClick = function(span, matchIdx) {
    closePopover();
    const match = spellMatches[matchIdx];
    activeMatchIndex = matchIdx;
    currentWord = span;

    // Construir sugerencias (mÃ¡x 5)
    const suggestions = match.replacements.slice(0, 5).map(r => r.value);
    spellSuggestions.innerHTML = '';
    if (suggestions.length === 0) {
      spellSuggestions.innerHTML = '<p class="spell-no-suggestions">No encontramos correcciones automÃ¡ticas para esta palabra.</p>';
    } else {
      suggestions.forEach(sug => {
        const btn = document.createElement('button');
        btn.className = 'spell-suggestion-btn';
        btn.textContent = sug;
        btn.type = 'button';
        btn.onclick = () => applyCorrection(sug);
        spellSuggestions.appendChild(btn);
      });
    }

    // Posicionar popover cerca del span
    const rect = span.getBoundingClientRect();
    spellPopover.removeAttribute('hidden');
    const pw = spellPopover.offsetWidth || 240;
    const ph = spellPopover.offsetHeight || 160;
    let left = rect.left;
    let top  = rect.top - ph - 10;
    spellPopover.dataset.placement = 'top';
    if (top < 8) {
      top = rect.bottom + 10;
      spellPopover.dataset.placement = 'bottom';
    }
    if (left + pw > window.innerWidth - 12) left = window.innerWidth - pw - 12;
    if (left < 12) left = 12;
    spellPopover.style.left = left + 'px';
    spellPopover.style.top  = top + 'px';
  };

  // ---- APLICAR CORRECCIÃ“N ----
  function applyCorrection(replacement) {
    if (activeMatchIndex === null) return;
    const match = spellMatches[activeMatchIndex];
    const original = storyBody.value.slice(match.offset, match.offset + match.length);

    decisions.push({ matchIndex: activeMatchIndex, type: 'fixed', original, result: replacement });
    replaceCurrentWord(replacement, 'spell-fixed-word');
    closePopover();
  }

  // ---- MANTENER PALABRA ----
  spellKeepBtn.addEventListener('click', () => {
    if (activeMatchIndex === null) return;
    const match = spellMatches[activeMatchIndex];
    const original = storyBody.value.slice(match.offset, match.offset + match.length);
    decisions.push({ matchIndex: activeMatchIndex, type: 'kept', original, result: original });
    if (currentWord) {
      currentWord.className = 'spell-kept-word';
      currentWord.removeAttribute('onclick');
      currentWord.removeAttribute('data-idx');
    }
    closePopover();
  });

  function replaceCurrentWord(replacement, className) {
    const match = spellMatches[activeMatchIndex];
    const originalLength = match.length;
    storyBody.value = storyBody.value.slice(0, match.offset) + replacement + storyBody.value.slice(match.offset + match.length);
    if (currentWord) {
      currentWord.textContent = replacement;
      currentWord.className = className;
      currentWord.removeAttribute('onclick');
      currentWord.removeAttribute('data-idx');
    }
    const diff = replacement.length - originalLength;
    spellMatches[activeMatchIndex] = { ...match, length: replacement.length };
    spellMatches.forEach((item, index) => {
      if (index !== activeMatchIndex && item.offset > match.offset) {
        spellMatches[index] = { ...item, offset: item.offset + diff };
      }
    });
  }

  // ---- CONSTRUIR TEXTO CON CORRECCIONES APLICADAS ----
  function buildCorrectedText() {
    let text = storyBody.value;
    // Aplicar correcciones en orden inverso para no desplazar offsets
    const fixed = decisions
      .filter(d => d.type === 'fixed')
      .map(d => ({ ...spellMatches[d.matchIndex], result: d.result }))
      .sort((a, b) => b.offset - a.offset);
    fixed.forEach(f => {
      text = text.slice(0, f.offset) + f.result + text.slice(f.offset + f.length);
    });
    return text;
  }

  function updateTextareaValue() {
    storyBody.value = buildCorrectedText();
    // Recalcular offsets de los matches restantes
    recalculateOffsets();
  }

  function recalculateOffsets() {
    // Re-aplicar offsets ajustados para correcciones ya hechas
    let delta = 0;
    const fixedDecisions = decisions
      .filter(d => d.type === 'fixed')
      .sort((a, b) => spellMatches[a.matchIndex].offset - spellMatches[b.matchIndex].offset);
    fixedDecisions.forEach(d => {
      const match = spellMatches[d.matchIndex];
      const diff = d.result.length - match.length;
      // Desplazar todos los matches posteriores
      spellMatches.forEach((m, i) => {
        if (m.offset > match.offset + delta) {
          spellMatches[i] = { ...m, offset: m.offset + diff };
        }
      });
      delta += diff;
    });
  }

  // ---- CERRAR POPOVER ----
  function closePopover() {
    spellPopover.hidden = true;
    activeMatchIndex = null;
    currentWord = null;
  }

  function exitSpellReviewMode() {
    closePopover();
    spellOverlay.hidden = true;
    spellOverlay.innerHTML = "";
    storyBody.style.visibility = "";
    spellActive = false;
    spellMatches = [];
    decisions = [];
    activeMatchIndex = null;
    currentWord = null;
    spellCheckBtn.textContent = '\u{1F50D} Revisar ortograf\u00EDa';
    spellCheckBtn.classList.remove('has-details', 'checking');
    spellCheckBtn.disabled = false;
    storyBody.focus();
  }
  spellPopoverClose.addEventListener('click', closePopover);
  document.addEventListener('click', e => {
    if (!spellPopover.hidden && !spellPopover.contains(e.target) && !e.target.classList.contains('spell-error-word')) {
      closePopover();
    }
  });

  // ---- DETALLES DE ESCRITURA ----
  function showSpellDetails() {
    const total = spellMatches.length;
    const fixed = decisions.filter(d => d.type === 'fixed').length;
    const kept  = decisions.filter(d => d.type === 'kept').length;
    const pending = total - fixed - kept;

    spellDetailsList.innerHTML = `
      <div class="spell-stats">
        <span class="spell-stat-badge error">ðŸ”´ ${total} error${total !== 1 ? 'es' : ''} detectado${total !== 1 ? 's' : ''}</span>
        <span class="spell-stat-badge fixed">âœ… ${fixed} corregido${fixed !== 1 ? 's' : ''}</span>
        <span class="spell-stat-badge kept">ðŸ“Œ ${kept} mantenido${kept !== 1 ? 's' : ''}</span>
        ${pending > 0 ? `<span class="spell-stat-badge error">â³ ${pending} sin revisar</span>` : ''}
      </div>
      ${decisions.length === 0 ? '<p style="color:var(--text-muted);text-align:center;font-style:italic">Aún no has tomado decisiones sobre los errores.</p>' : ''}
      ${decisions.map(d => `
        <div class="spell-detail-item">
          ${d.type === 'fixed'
            ? `<span class="spell-detail-original">${d.original}</span>
               <span class="spell-detail-arrow">â†’</span>
               <span class="spell-detail-result">${d.result}</span>`
            : `<span class="spell-kept-word" style="font-weight:600">ðŸ“Œ "${d.original}"</span>
               <span class="spell-detail-kept">â€” mantenido como nombre propio</span>`
          }
        </div>
      `).join('')}
    `;
    spellDetailsModal.removeAttribute('hidden');
  }

  [spellDetailsClose, spellDetailsExit].forEach(btn => {
    btn.addEventListener('click', () => { spellDetailsModal.hidden = true; });
  });
  spellDetailsModal.addEventListener('click', e => {
    if (e.target === spellDetailsModal) spellDetailsModal.hidden = true;
  });

  // ---- LIMPIAR AL PRESIONAR "NUEVO" ----
  const newBtnEl = document.getElementById('newBtn');
  if (newBtnEl) {
    const origNew = newBtnEl.onclick;
    newBtnEl.addEventListener('click', () => {
      exitSpellReviewMode();
    });
  }
})();

// ================= BOTÃ“N ELIMINAR CUENTO + MIS CUENTOS ===================

// BotÃ³n Eliminar cuento activo en el editor
(function() {
  const deleteStoryBtn = document.getElementById('deleteStoryBtn');
  if (!deleteStoryBtn) return;

  deleteStoryBtn.addEventListener('click', async () => {
    // Buscar si el cuento actual ya estÃ¡ publicado
    const title = els.storyTitle ? els.storyTitle.value.trim() : '';
    const author = state.name;
    if (!title) {
      alert('No hay ningÃºn cuento cargado para eliminar.');
      return;
    }

    // Buscar en state.stories el cuento del usuario con ese título
    const match = state.stories.find(s => s.title === title && s.author === author);
    if (!match) {
      alert('Este cuento no estÃ¡ publicado aÃºn. Si quieres limpiar el formulario, usa "âž• Nuevo".');
      return;
    }

    await confirmAndModerateStory(match.id, "delete");
    if (match.deleted) clearForm();
  });
})();

function renderMyCuentos() {
  const container = document.getElementById("myCuentosList");
  if (!container) return;
  renderStudentAchievementProfile();
  
  try {
    if (!state.name) {
      container.innerHTML = '<p class="muted" style="text-align:center;padding:24px">Inicia sesion para ver tus cuentos.</p>';
      return;
    }

    const publishedStories = state.stories.filter(story => isStoryOwnedByCurrentUser(story) && !story.deleted);
    const draftStories = getDraftStoriesForCurrentUser();
    const myStories = [...draftStories, ...publishedStories];

    if (!myStories.length) {
      container.innerHTML = `
        <div class="empty-state">
          <strong>Aún no tienes cuentos creados.</strong>
          <p>Comienza escribiendo tu primera historia en la Mesa de escritura.</p>
          <button class="primary-button compact-button" type="button" data-create-first-story>Crear mi primer cuento</button>
        </div>`;
      container.querySelector("[data-create-first-story]")?.addEventListener("click", () => showView("escritura"));
      return;
    }

    container.innerHTML = "";
    myStories.forEach(story => {
      const status = story.status || "published";
      const rawDate = story.updatedAt || story.createdAt || story.ts;
      const date = rawDate ? formatStoryDate(rawDate) : "";
      const metaParts = [date, story.course || story.curso].filter(Boolean);
      const excerpt = story.body ? `${story.body.slice(0, 160)}${story.body.length > 160 ? "..." : ""}` : "Borrador sin texto todavia.";
      const card = document.createElement("article");
      card.className = "story-card";
      applyStoryCardRewardClasses(card, story);
      card.innerHTML = `
        <div class="story-card-header">
          <div>
            <h3 class="story-card-title">${escapeHtml(story.title || "Cuento sin titulo")}</h3>
            <p class="story-card-meta muted" style="font-size:0.78rem">${escapeHtml(metaParts.join(" â€¢ "))}</p>
          </div>
          <span class="status-badge" data-status="${escapeHtml(status)}">${escapeHtml(getStoryStatusLabel(status))}</span>
        </div>
        ${getOracleSummaryHtml(story.oracleResults)}
        <p class="story-card-body" style="font-size:0.9rem;margin-top:8px;color:var(--text-muted)">${escapeHtml(excerpt)}</p>
        <div class="card-actions-row">
          ${story.isDraftRecord
            ? `<button class="secondary-button compact-button" type="button" data-edit-draft>Editar borrador</button>
               <button class="secondary-button danger-btn" style="font-size:0.8rem;padding:4px 12px" type="button" data-delete-draft="${escapeHtml(story.id)}">Eliminar borrador</button>`
            : `<button class="read-story-button" type="button" data-open-story="${escapeHtml(story.id)}">Leer cuento</button>`}
        </div>
      `;

      card.querySelector("[data-edit-draft]")?.addEventListener("click", () => {
        state.editingDraftId = story.id;
        if (els.storyTitle) els.storyTitle.value = story.title || "";
        if (els.storyBody) els.storyBody.value = story.body || "";
        currentOracleResults = Array.isArray(story.oracleResults) ? story.oracleResults : [];
        renderOracleResults();
        showView("crear");
        setTimeout(() => els.storyTitle?.focus(), 120);
      });

      card.querySelector("[data-delete-draft]")?.addEventListener("click", async () => {
        if (!confirm(`Â¿EstÃ¡s seguro de que quieres eliminar el borrador "${story.title}"?`)) return;
        
        // Local removal
        state.drafts = state.drafts.filter(d => d.id !== story.id);
        if (state.editingDraftId === story.id) clearForm();
        
        // Cloud removal
        if (state.firebase && state.email) {
          const { firestore } = state.firebase;
          const db = firestore.getFirestore();
          try {
            await firestore.deleteDoc(firestore.doc(db, "users", state.email, "drafts", story.id));
          } catch (e) {
            console.error("Error al borrar borrador de la nube", e);
          }
        }
        renderMyCuentos();
      });

      card.querySelector("[data-open-story]")?.addEventListener("click", () => openStoryDialog(story.id));
      container.appendChild(card);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => card.classList.add("is-visible"));
      });
    });
  } catch (err) {
    container.innerHTML = `<div style="color:red;padding:20px;border:1px solid red"><strong>Error en renderMyCuentos:</strong><br>${err.stack}</div>`;
  }
}


// Lï¿½gica de Validaciï¿½n de Desafï¿½os
function normalizeTextForChallenge(text) {
  if (!text) return "";
  return String(text)
    .toLowerCase()
    .replace(/[ï¿½ï¿½ï¿½ï¿½]/g, "a")
    .replace(/[ï¿½ï¿½ï¿½ï¿½]/g, "e")
    .replace(/[ï¿½ï¿½ï¿½ï¿½]/g, "i")
    .replace(/[ï¿½ï¿½ï¿½ï¿½]/g, "o")
    .replace(/[ï¿½ï¿½ï¿½ï¿½]/g, "u")
    .replace(/[^\w\sï¿½]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function checkStoryAgainstChallenge(storyTitle, storyBody, challenge) {
  const fullText = normalizeTextForChallenge(storyTitle + " " + storyBody);
  const keywords = [
    challenge.suggestedCharacter,
    challenge.suggestedPlace,
    challenge.suggestedObject,
    challenge.specialCondition
  ].filter(val => val && String(val).trim() !== "");

  if (keywords.length === 0) {
    return true;
  }

  for (const kw of keywords) {
    const normalizedKeyword = normalizeTextForChallenge(String(kw));
    if (normalizedKeyword && !fullText.includes(normalizedKeyword)) {
      return false;
    }
  }
  return true;
}



async function loadPublicCollections() {
  if (!state.firebase) {
    state.challenges = JSON.parse(localStorage.getItem("admin_challenges") || "[]");
    state.titleRules = JSON.parse(localStorage.getItem("admin_title_rules") || "[]");
    ensureDefaultTitleRules();
    ensureSimpleDefaultChallenges();
    return;
  }
  try {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    const [challengeSnap, titleSnap] = await Promise.all([
      firestore.getDocs(firestore.collection(db, "challenges")),
      firestore.getDocs(firestore.collection(db, "titleRules"))
    ]);
    state.challenges = challengeSnap.docs.map(doc => normalizeAdminDoc(doc.id, doc.data()));
    state.titleRules = titleSnap.docs.map(doc => normalizeAdminDoc(doc.id, doc.data()));
    ensureDefaultTitleRules();
    ensureSimpleDefaultChallenges();
  } catch (error) {
    console.info("No se pudieron cargar desafï¿½os o tï¿½tulos pï¿½blicos.", error);
  }
}

function getCurrentStudentStatsKey() {
  return state.email || state.rut || state.name || "";
}

function getEmptyStudentStats() {
  return {
    completedChallengesCount: 0,
    completedChallengeIds: [],
    unlockedTitles: [],
    publishedStoriesCount: 0,
    oracleUsesCount: 0,
    totalVotesReceived: 0,
    challengeProgress: {},
    currentTitle: "",
    pergaminsAvailable: 0,
    pergaminsTotalEarned: 0,
    pergaminsSpent: 0,
    pergaminTransactions: [],
    pergaminActionLedger: {},
    pergaminDailyLedger: {},
    ownedRewards: [],
    equippedFrame: "",
    equippedBackground: "",
    equippedWritingDesk: "",
    equippedBadges: [],
    equippedTitleEffect: "",
    lastPergaminReward: null,
    lastUpdated: ""
  };
}

async function loadStudentStats() {
  const statsKey = getCurrentStudentStatsKey();
  if (!statsKey || !isStudentRole()) {
    state.studentStats = null;
    renderStudentAchievementProfile();
    return null;
  }

  let studentStats = getEmptyStudentStats();
  if (state.firebase) {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    try {
      const statsDoc = await firestore.getDoc(firestore.doc(db, "studentStats", statsKey));
      if (statsDoc.exists()) studentStats = { ...studentStats, ...statsDoc.data() };
    } catch (error) {
      console.info("No se pudo cargar el perfil de logros del estudiante.", error);
    }
  } else {
    studentStats = JSON.parse(localStorage.getItem("student_stats_" + statsKey) || JSON.stringify(studentStats));
  }

  state.studentStats = refreshStudentStatsFromStories(normalizeStudentStats(studentStats));
  persistStudentStats(state.studentStats);
  renderStudentAchievementProfile();
  return state.studentStats;
}

function normalizeStudentStats(studentStats = {}) {
  const normalized = { ...getEmptyStudentStats(), ...studentStats };
  normalized.completedChallengeIds = Array.isArray(normalized.completedChallengeIds) ? normalized.completedChallengeIds : [];
  normalized.unlockedTitles = Array.isArray(normalized.unlockedTitles) ? normalized.unlockedTitles : [];
  normalized.challengeProgress = normalized.challengeProgress && typeof normalized.challengeProgress === "object" ? normalized.challengeProgress : {};
  normalized.completedChallengesCount = Number(normalized.completedChallengesCount || normalized.completedChallengeIds.length || 0);
  normalized.publishedStoriesCount = Number(normalized.publishedStoriesCount || 0);
  normalized.oracleUsesCount = Number(normalized.oracleUsesCount || 0);
  normalized.totalVotesReceived = Number(normalized.totalVotesReceived || 0);
  normalized.pergaminsAvailable = Math.max(0, Number(normalized.pergaminsAvailable || 0));
  normalized.pergaminsTotalEarned = Math.max(0, Number(normalized.pergaminsTotalEarned || 0));
  normalized.pergaminsSpent = Math.max(0, Number(normalized.pergaminsSpent || 0));
  normalized.pergaminTransactions = Array.isArray(normalized.pergaminTransactions) ? normalized.pergaminTransactions : [];
  normalized.pergaminActionLedger = normalized.pergaminActionLedger && typeof normalized.pergaminActionLedger === "object" ? normalized.pergaminActionLedger : {};
  normalized.pergaminDailyLedger = normalized.pergaminDailyLedger && typeof normalized.pergaminDailyLedger === "object" ? normalized.pergaminDailyLedger : {};
  normalized.ownedRewards = Array.isArray(normalized.ownedRewards) ? normalized.ownedRewards : [];
  normalized.equippedBadges = Array.isArray(normalized.equippedBadges) ? normalized.equippedBadges.slice(0, 3) : [];
  normalized.equippedFrame = normalized.equippedFrame || "";
  normalized.equippedBackground = normalized.equippedBackground || "";
  normalized.equippedWritingDesk = normalized.equippedWritingDesk || "";
  normalized.equippedTitleEffect = normalized.equippedTitleEffect || "";
  normalized.lastPergaminReward = normalized.lastPergaminReward || null;
  return normalized;
}

function getChallengeProgress(challenge, stats = state.studentStats || getEmptyStudentStats()) {
  const target = Math.max(Number(challenge.target || 1), 1);
  let current = 0;
  if (challenge.type === "oracle_uses") current = Number(stats.oracleUsesCount || 0);
  else if (challenge.type === "votes_received") current = Number(stats.totalVotesReceived || 0);
  else if (challenge.type === "stories_published") current = Number(stats.publishedStoriesCount || 0);
  else if (challenge.type === "keyword") current = Number(stats.challengeProgress?.[challenge.id] || 0);
  else current = stats.completedChallengeIds?.includes(challenge.id) ? target : 0;
  current = Math.max(0, Math.min(current, target));
  return {
    current,
    target,
    remaining: Math.max(target - current, 0),
    percent: Math.round((current / target) * 100),
    complete: current >= target
  };
}

function evaluateStudentChallengeCompletion(studentStats) {
  const stats = normalizeStudentStats(studentStats);
  let changed = false;
  const unlockedTitles = [];
  getAvailableStudentChallenges().forEach(challenge => {
    const progress = getChallengeProgress(challenge, stats);
    if (!progress.complete || stats.completedChallengeIds.includes(challenge.id)) return;
    stats.completedChallengeIds.push(challenge.id);
    if (challenge.rewardTitle && !stats.unlockedTitles.includes(challenge.rewardTitle)) {
      stats.unlockedTitles.push(challenge.rewardTitle);
      unlockedTitles.push(challenge.rewardTitle);
    }
    changed = true;
  });
  stats.completedChallengesCount = stats.completedChallengeIds.length;
  return { stats, changed, unlockedTitles };
}

function refreshStudentStatsFromStories(studentStats = state.studentStats || getEmptyStudentStats()) {
  const stats = normalizeStudentStats(studentStats);
  const ownedStories = (state.stories || []).filter(story => isStoryOwnedByCurrentUser(story) && !story.deleted);
  stats.publishedStoriesCount = Math.max(stats.publishedStoriesCount, ownedStories.filter(story => (story.status || "published") !== "draft").length);
  stats.totalVotesReceived = Math.max(stats.totalVotesReceived, ownedStories.reduce((sum, story) => sum + Number(story.ratingCount || 0), 0));
  stats.oracleUsesCount = Math.max(stats.oracleUsesCount, ownedStories.reduce((sum, story) => sum + (Array.isArray(story.oracleResults) ? story.oracleResults.length : 0), 0));
  getAvailableStudentChallenges()
    .filter(challenge => challenge.type === "keyword" && challenge.keyword)
    .forEach(challenge => {
      const keyword = normalizeTextForChallenge(challenge.keyword);
      const hits = ownedStories.filter(story => normalizeTextForChallenge(`${story.title || ""} ${story.body || ""}`).includes(keyword)).length;
      stats.challengeProgress[challenge.id] = Math.max(Number(stats.challengeProgress[challenge.id] || 0), hits);
    });
  return evaluateStudentChallengeCompletion(stats).stats;
}

async function persistStudentStats(stats = state.studentStats) {
  const statsKey = getCurrentStudentStatsKey();
  if (!statsKey || !stats) return;
  state.studentStats = normalizeStudentStats(stats);
  if (state.firebase) {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    try {
      await firestore.setDoc(firestore.doc(db, "studentStats", statsKey), {
        ...state.studentStats,
        lastUpdated: firestore.serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.info("No se pudo guardar el progreso del estudiante.", error);
    }
  } else {
    localStorage.setItem("student_stats_" + statsKey, JSON.stringify(state.studentStats));
  }
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getCurrentStudentId() {
  return state.email || state.rut || state.name || "";
}

function getTeacherStorePreviewKey() {
  return `teacher_store_preview_${state.email || state.rut || state.name || "default"}`;
}

function getTeacherStorePreviewStats() {
  if (!state.teacherStorePreview) {
    try {
      state.teacherStorePreview = JSON.parse(localStorage.getItem(getTeacherStorePreviewKey()) || "{}");
    } catch (error) {
      state.teacherStorePreview = {};
    }
  }
  return normalizeStudentStats(state.teacherStorePreview);
}

function persistTeacherStorePreviewStats(stats) {
  state.teacherStorePreview = normalizeStudentStats(stats);
  localStorage.setItem(getTeacherStorePreviewKey(), JSON.stringify(state.teacherStorePreview));
}

function getStoreStatsForCurrentUser() {
  return hasStaffPermissions()
    ? getTeacherStorePreviewStats()
    : normalizeStudentStats(state.studentStats || getEmptyStudentStats());
}

function getPergaminStoryKey(story = {}) {
  return String(story.id || story.authorId || story.title || "").toLowerCase();
}

function getStoryTextFingerprint(text = "") {
  return normalizeTextForChallenge(text).replace(/\s+/g, " ").trim();
}

function hasArtificialRepetition(text = "") {
  const words = normalizeTextForChallenge(text).split(/\s+/).filter(Boolean);
  if (words.length < 40) return false;
  const uniqueRatio = new Set(words).size / words.length;
  const chunks = String(text).match(/.{1,80}/g) || [];
  const repeatedChunks = chunks.filter((chunk, index) => chunks.indexOf(chunk) !== index);
  return uniqueRatio < 0.32 || repeatedChunks.length > Math.max(3, chunks.length * 0.35);
}

function hasDuplicateStoryByCurrentUser(body = "", ignoreStoryId = "") {
  const fingerprint = getStoryTextFingerprint(body);
  if (!fingerprint) return false;
  return (state.stories || []).some(story => {
    if (ignoreStoryId && story.id === ignoreStoryId) return false;
    if (!isStoryOwnedByCurrentUser(story)) return false;
    return getStoryTextFingerprint(story.body || "") === fingerprint;
  });
}

function getWritingPergaminReward(body = "") {
  const length = String(body || "").trim().length;
  if (length < 300) return { amount: 0, tier: 0, length };
  if (length < 600) return { amount: 10, tier: 1, length };
  if (length < 1000) return { amount: 20, tier: 2, length };
  if (length < 1500) return { amount: 35, tier: 3, length };
  if (length < 2500) return { amount: 50, tier: 4, length };
  return { amount: 70, tier: 5, length };
}

function canUseDailyPergaminReward(stats, action, limit = Infinity) {
  if (!Number.isFinite(limit)) return true;
  const today = getTodayKey();
  const dayLedger = stats.pergaminDailyLedger?.[today] || {};
  return Number(dayLedger[action] || 0) < limit;
}

function incrementDailyPergaminReward(stats, action) {
  const today = getTodayKey();
  stats.pergaminDailyLedger = stats.pergaminDailyLedger || {};
  stats.pergaminDailyLedger[today] = {
    ...(stats.pergaminDailyLedger[today] || {}),
    [action]: Number(stats.pergaminDailyLedger[today]?.[action] || 0) + 1
  };
}

async function addPergaminTransaction({ type = "earn", amount = 0, reason = "", message = "", relatedStoryId = "", actionKey = "", dailyAction = "", dailyLimit = Infinity, studentId = getCurrentStudentId(), studentName = state.name || "Estudiante", silent = false }) {
  if (!isStudentRole() || !studentId || !amount) return false;
  const stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  if (actionKey && stats.pergaminActionLedger[actionKey]) return false;
  if (dailyAction && !canUseDailyPergaminReward(stats, dailyAction, dailyLimit)) return false;

  const signedAmount = type === "spend" ? -Math.abs(amount) : Math.abs(amount);
  if (type === "spend" && stats.pergaminsAvailable < Math.abs(amount)) return false;
  stats.pergaminsAvailable += signedAmount;
  if (type === "earn") stats.pergaminsTotalEarned += Math.abs(amount);
  if (type === "spend") stats.pergaminsSpent += Math.abs(amount);
  if (actionKey) stats.pergaminActionLedger[actionKey] = true;
  if (dailyAction) incrementDailyPergaminReward(stats, dailyAction);

  const transaction = {
    id: crypto.randomUUID(),
    studentId,
    studentName,
    type,
    amount: signedAmount,
    reason,
    message,
    relatedStoryId,
    createdAt: new Date().toISOString(),
    balanceAfter: stats.pergaminsAvailable
  };
  stats.pergaminTransactions = [transaction, ...(stats.pergaminTransactions || [])].slice(0, 80);
  stats.lastPergaminReward = transaction;
  stats.lastUpdated = new Date().toISOString();
  state.studentStats = stats;
  await persistStudentStats(stats);
  renderStudentAchievementProfile();
  renderClubStore();
  if (!silent) showPergaminToast(message || `${type === "earn" ? "Ganaste" : "Usaste"} ${Math.abs(amount)} 📜 Pergaminos.`);
  return true;
}

async function addPergaminTransactionForStudent(studentId, transaction) {
  if (!studentId || !transaction?.amount) return false;
  if (studentId === getCurrentStudentId() && isStudentRole()) {
    return addPergaminTransaction(transaction);
  }
  if (!state.firebase) return false;
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  try {
    const statsRef = firestore.doc(db, "studentStats", studentId);
    const snap = await firestore.getDoc(statsRef);
    const stats = normalizeStudentStats(snap.exists() ? snap.data() : getEmptyStudentStats());
    if (transaction.actionKey && stats.pergaminActionLedger[transaction.actionKey]) return false;
    const amount = Math.abs(Number(transaction.amount || 0));
    stats.pergaminsAvailable += amount;
    stats.pergaminsTotalEarned += amount;
    if (transaction.actionKey) stats.pergaminActionLedger[transaction.actionKey] = true;
    const log = {
      id: crypto.randomUUID(),
      studentId,
      studentName: transaction.studentName || "",
      type: "earn",
      amount,
      reason: transaction.reason || "",
      message: transaction.message || "",
      relatedStoryId: transaction.relatedStoryId || "",
      createdAt: new Date().toISOString(),
      balanceAfter: stats.pergaminsAvailable
    };
    stats.pergaminTransactions = [log, ...(stats.pergaminTransactions || [])].slice(0, 80);
    stats.lastPergaminReward = log;
    await firestore.setDoc(statsRef, { ...stats, lastUpdated: firestore.serverTimestamp() }, { merge: true });
    return true;
  } catch (error) {
    console.info("No se pudo registrar Pergaminos para otro estudiante.", error);
    return false;
  }
}

function showPergaminToast(message, options = {}) {
  if (!message) return;
  const type = options.type || "pergamin";
  const title = options.title || (type === "spend" ? "Recompensa adquirida" : "Movimiento del Club");
  const icon = options.icon || (type === "title" ? "&#127942;" : type === "spend" ? "&#127873;" : "&#128220;");
  showRewardCelebration({ title, message, icon, type, actionLabel: options.actionLabel, onAction: options.onAction });
}

function showRewardCelebration({ title = "Recompensa del Club", message = "", icon = "&#127873;", type = "pergamin", actionLabel = "", onAction = null } = {}) {
  if (!message) return;
  const payload = { title, message, icon, type, actionLabel, onAction };
  if (document.querySelector(".reward-celebration")) {
    window.__rewardCelebrationQueue = window.__rewardCelebrationQueue || [];
    window.__rewardCelebrationQueue.push(payload);
    return;
  }
  const overlay = document.createElement("div");
  overlay.className = `reward-celebration reward-celebration-${type}`;
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  overlay.innerHTML = `
    <article class="reward-celebration-card">
      <div class="reward-burst" aria-hidden="true"></div>
      <div class="reward-confetti" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span><span></span>
      </div>
      <div class="reward-celebration-icon" aria-hidden="true">${icon}</div>
      <p class="eyebrow">${escapeHtml(title)}</p>
      <h2>${escapeHtml(message)}</h2>
      <p class="reward-celebration-note">Sigue escribiendo, leyendo y participando en el Club.</p>
      ${actionLabel ? `<button class="primary-button compact-button" type="button" data-reward-action>${escapeHtml(actionLabel)}</button>` : ""}
      <button class="reward-celebration-close" type="button" aria-label="Cerrar">&times;</button>
    </article>
  `;
  const close = () => {
    window.clearTimeout(overlay.__rewardTimer);
    overlay.classList.remove("is-visible");
    setTimeout(() => {
      overlay.remove();
      const next = (window.__rewardCelebrationQueue || []).shift();
      if (next) showRewardCelebration(next);
    }, 320);
  };
  overlay.querySelector(".reward-celebration-close")?.addEventListener("click", close);
  overlay.querySelector("[data-reward-action]")?.addEventListener("click", async () => {
    if (typeof onAction === "function") await onAction();
    close();
  });
  document.body.append(overlay);
  requestAnimationFrame(() => overlay.classList.add("is-visible"));
  overlay.__rewardTimer = window.setTimeout(close, 5000);
}

async function awardStoryPublicationPergamins(story) {
  if (!isStudentRole() || !story) return false;
  const reward = getWritingPergaminReward(story.body || "");
  if (!reward.amount) return false;
  if (hasArtificialRepetition(story.body || "")) return false;
  if (hasDuplicateStoryByCurrentUser(story.body || "", story.id)) return false;
  const actionKey = `publish:${story.id || getStoryTextFingerprint(story.body || "")}:tier:${reward.tier}`;
  return addPergaminTransaction({
    type: "earn",
    amount: reward.amount,
    reason: "PublicaciÃ³n de cuento",
    message: `Ganaste ${reward.amount} 📜 Pergaminos por publicar un cuento de ${reward.length} caracteres.`,
    relatedStoryId: story.id || "",
    actionKey
  });
}

async function awardImprovedStoryPergamins(story) {
  if (!isStudentRole() || !story?.title) return false;
  const normalizedTitle = normalizeTextForChallenge(story.title);
  const previousFeedbackStory = (state.stories || []).find(item => {
    if (!isStoryOwnedByCurrentUser(item)) return false;
    if (item.id === story.id) return false;
    const sameTitle = normalizeTextForChallenge(item.title || "") === normalizedTitle;
    const hasFeedback = ["returned", "hidden"].includes(item.status || "") || Boolean(item.teacherReview || item.hiddenReason || item.returnedAt);
    return sameTitle && hasFeedback;
  });
  if (!previousFeedbackStory) return false;
  return addPergaminTransaction({
    type: "earn",
    amount: 25,
    reason: "Mejora tras retroalimentaciÃ³n",
    message: "Ganaste 25 📜 Pergaminos por mejorar un cuento despuÃ©s de recibir retroalimentaciÃ³n.",
    relatedStoryId: previousFeedbackStory.id || story.id || "",
    actionKey: `improve:${previousFeedbackStory.id || normalizedTitle}`
  });
}

async function awardDraftPergamins(draft) {
  if (!isStudentRole() || !draft?.body || String(draft.body).trim().length < 120) return false;
  if (hasArtificialRepetition(draft.body)) return false;
  return addPergaminTransaction({
    type: "earn",
    amount: 3,
    reason: "Borrador vÃ¡lido guardado",
    message: "Ganaste 3 📜 Pergaminos por guardar un borrador vÃ¡lido.",
    relatedStoryId: draft.id || "",
    actionKey: `draft:${draft.id || getTodayKey()}`,
    dailyAction: "save_draft",
    dailyLimit: PERGAMIN_LIMITS.save_draft
  });
}

async function awardSpellCheckPergamins() {
  if (!isStudentRole()) return false;
  return addPergaminTransaction({
    type: "earn",
    amount: 5,
    reason: "RevisiÃ³n de ortografÃ­a",
    message: "Ganaste 5 📜 Pergaminos por revisar ortografÃ­a antes de publicar.",
    actionKey: `spell:${getTodayKey()}:${getStoryTextFingerprint(els.storyBody?.value || "").slice(0, 40)}`,
    dailyAction: "spell_check",
    dailyLimit: PERGAMIN_LIMITS.spell_check
  });
}

async function awardOraclePergamins() {
  if (!isStudentRole()) return false;
  return addPergaminTransaction({
    type: "earn",
    amount: 5,
    reason: "Uso del Oráculo creativo",
    message: "Ganaste 5 📜 Pergaminos por usar el Oráculo creativo en tu historia.",
    actionKey: `oracle:${getTodayKey()}:${currentOracleResults.length}`,
    dailyAction: "oracle_use",
    dailyLimit: PERGAMIN_LIMITS.oracle_use
  });
}

function scheduleReadReward(story) {
  if (!isStudentRole() || !story || isStoryOwnedByCurrentUser(story)) return;
  const storyKey = getPergaminStoryKey(story);
  if (!storyKey || hasLocalAction(storyKey, "read_reward")) return;
  window.clearTimeout(window.__pergaminReadTimer);
  window.__pergaminReadTimer = window.setTimeout(async () => {
    const selected = getSelectedDialogStory();
    if (!els.storyDialog.open || !selected || getPergaminStoryKey(selected) !== storyKey) return;
    setLocalAction(storyKey, "read_reward", "1");
    await addPergaminTransaction({
      type: "earn",
      amount: 4,
      reason: "Lectura completa de cuento",
      message: "Ganaste 4 📜 Pergaminos por leer un cuento completo.",
      relatedStoryId: story.id || "",
      actionKey: `read:${storyKey}`,
      dailyAction: "read_story",
      dailyLimit: PERGAMIN_LIMITS.read_story
    });
  }, Math.min(30000, Math.max(9000, String(story.body || "").length * 18)));
}

function isValidPergaminComment(text = "") {
  const clean = String(text || "").trim();
  if (clean.length < 25) return false;
  const letters = clean.replace(/[^A-Za-zÃÃ‰ÃÃ“ÃšÃ¡Ã©Ã­Ã³ÃºÃ‘Ã±]/g, "");
  return letters.length >= 12;
}

function getStudentTitleCatalog() {
  const ruleTitles = (state.titleRules || [])
    .filter(rule => rule.status === "active")
    .map(rule => ({
      ...rule,
      name: rule.name || "",
      requiredCompletedChallenges: Number(rule.requiredCompletedChallenges || 0),
      source: "title_rule"
    }));
  const challengeTitles = getAvailableStudentChallenges()
    .filter(challenge => challenge.rewardTitle)
    .map(challenge => ({
      id: `reward-${challenge.id}`,
      name: challenge.rewardTitle,
      requiredCompletedChallenges: 0,
      challengeId: challenge.id,
      source: "challenge_reward",
      status: "active"
    }));
  const titles = [...ruleTitles, ...challengeTitles].filter(rule => rule.name);
  const seen = new Set();
  return titles
    .filter(rule => {
      const key = String(rule.name).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => Number(a.requiredCompletedChallenges) - Number(b.requiredCompletedChallenges));
}

function getChallengeProgressLabel(challenge, progress) {
  if (challenge.type === "oracle_uses") return progress.complete ? "Completado" : `Faltan ${progress.remaining} uso${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "votes_received") return progress.complete ? "Completado" : `Faltan ${progress.remaining} voto${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "stories_published") return progress.complete ? "Completado" : `Faltan ${progress.remaining} cuento${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "keyword") return progress.complete ? "Completado" : `Falta usar la palabra clave`;
  return progress.complete ? "Completado" : `Falta completar el desaf\u00edo`;
}

function getAvailableStudentChallenges() {
  const course = state.course || "Sin curso";
  return (state.challenges || [])
    .filter(challenge => {
      const assignedCourses = Array.isArray(challenge.assignedCourses) ? challenge.assignedCourses : ["all"];
      return challenge.status === "active" && (assignedCourses.includes("all") || assignedCourses.includes(course));
    })
    .sort((a, b) => Number(Boolean(b.isDefaultChallenge)) - Number(Boolean(a.isDefaultChallenge)) || String(a.title || "").localeCompare(String(b.title || ""), "es"));
}

function getActiveStoreRewards() {
  return CLUB_STORE_REWARDS.filter(reward => reward.isActive !== false);
}

function hasRequiredRewardTitle(reward, stats = state.studentStats || getEmptyStudentStats()) {
  if (!reward.requiredTitle) return true;
  const unlocked = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  return unlocked.some(title => String(title).toLowerCase() === String(reward.requiredTitle).toLowerCase());
}

function getRewardState(reward, stats = state.studentStats || getEmptyStudentStats()) {
  if (hasStaffPermissions()) {
    return isRewardEquipped(reward, stats) ? "equipped" : "teacher_unlocked";
  }
  const owned = stats.ownedRewards.includes(reward.id);
  if (owned && isRewardEquipped(reward, stats)) return "equipped";
  if (owned) return "owned";
  if (!hasRequiredRewardTitle(reward, stats)) return "locked";
  if (stats.pergaminsAvailable < reward.cost) return "insufficient";
  return "available";
}

function isRewardEquipped(reward, stats = state.studentStats || getEmptyStudentStats()) {
  if (reward.category === "frame") return stats.equippedFrame === reward.id;
  if (reward.category === "background") return stats.equippedBackground === reward.id;
  if (reward.category === "desk_theme") return stats.equippedWritingDesk === reward.id;
  if (reward.category === "title_effect") return stats.equippedTitleEffect === reward.id;
  return false;
}

function getRewardStateLabel(stateName) {
  return ({
    teacher_unlocked: "Desbloqueado por defecto",
    equipped: "Equipado",
    owned: "Comprada",
    locked: "Bloqueada por título",
    insufficient: "Sin Pergaminos suficientes",
    available: "Disponible"
  }[stateName] || "Disponible");
}

function renderPergaminBalanceCard() {
  const stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  const last = stats.lastPergaminReward;
  if (hasStaffPermissions()) {
    return `
      <article class="pergamin-profile-card teacher-access-card">
        <span>${PERGAMIN_ICON} Acceso docente</span>
        <strong>Todas las recompensas desbloqueadas</strong>
        <p>Modo de revisión, prueba y demostración para modelar perfiles de escritor.</p>
        <button class="primary-button compact-button" type="button" onclick="showView('tienda')">Ir a la Tienda del Club</button>
      </article>
    `;
  }
  const lastMessage = last ? cleanDisplayText(last.message || last.reason || "Movimiento registrado") : "Aún sin movimientos";
  return `
    <article class="pergamin-profile-card">
      <div>
        <span>${PERGAMIN_ICON} Mis Pergaminos</span>
        <strong>${stats.pergaminsAvailable} ${PERGAMIN_ICON}</strong>
      </div>
      <dl>
        <div><dt>Ganados</dt><dd>${stats.pergaminsTotalEarned} ${PERGAMIN_ICON}</dd></div>
        <div><dt>Gastados</dt><dd>${stats.pergaminsSpent} ${PERGAMIN_ICON}</dd></div>
        <div><dt>Último movimiento</dt><dd>${escapeHtml(lastMessage)}</dd></div>
      </dl>
      <button class="primary-button compact-button" type="button" onclick="showView('tienda')">Ir a la Tienda del Club</button>
    </article>
  `;
}

function renderClubStore() {
  if (!els.clubStoreContent || !els.clubStoreBalance) return;
  if (!state.name) {
    els.clubStoreBalance.innerHTML = `<strong>Inicia sesión</strong><span>para ver la tienda.</span>`;
    els.clubStoreContent.innerHTML = `<div class="empty-state"><strong>La tienda espera tu perfil.</strong><p>Ingresa como estudiante o docente administrador para revisar recompensas.</p></div>`;
    return;
  }
  const isTeacherStore = hasStaffPermissions();
  const stats = getStoreStatsForCurrentUser();
  applyRewardPageBackground(stats);
  if (els.clubStoreSubtitle) {
    els.clubStoreSubtitle.textContent = isTeacherStore
      ? "Acceso docente: todas las recompensas están desbloqueadas para revisión y demostración."
      : `Tienes ${stats.pergaminsAvailable} ${PERGAMIN_ICON} Pergaminos para desbloquear recompensas.`;
  }
  els.clubStoreBalance.innerHTML = isTeacherStore
    ? `<span>Acceso docente</span><strong>Todo desbloqueado</strong><small>Sin costo ni requisitos para probar.</small>`
    : `<span>Pergaminos disponibles</span><strong>${stats.pergaminsAvailable} ${PERGAMIN_ICON}</strong><small>Ganados: ${stats.pergaminsTotalEarned} · Gastados: ${stats.pergaminsSpent}</small>`;

  const selectedCategory = state.storeCategory || "all";
  const tabs = CLUB_STORE_CATEGORIES.map(([id, label]) => `
    <button class="store-category-tab ${selectedCategory === id ? "active" : ""}" type="button" data-store-category="${id}">${label}</button>
  `).join("");
  const rewards = getActiveStoreRewards()
    .filter(reward => selectedCategory === "all" || reward.category === selectedCategory)
    .sort((a, b) => Number(a.cost || 0) - Number(b.cost || 0) || String(a.name || "").localeCompare(String(b.name || ""), "es"));
  const cards = rewards.map(reward => renderRewardCard(reward, stats)).join("");
  const history = renderPergaminHistory(stats, isTeacherStore);
  els.clubStoreContent.innerHTML = `
    ${renderStoreProfilePreview(stats, isTeacherStore)}
    <div class="store-category-tabs">${tabs}</div>
    <div class="store-reward-grid">${cards}</div>
    ${history}
  `;
  els.clubStoreContent.querySelectorAll("[data-store-category]").forEach(button => {
    button.addEventListener("click", () => {
      state.storeCategory = button.dataset.storeCategory;
      renderClubStore();
    });
  });
  els.clubStoreContent.querySelectorAll("[data-buy-reward]").forEach(button => {
    button.addEventListener("click", () => purchaseReward(button.dataset.buyReward));
  });
  els.clubStoreContent.querySelectorAll("[data-equip-reward]").forEach(button => {
    button.addEventListener("click", () => equipStoreReward(button.dataset.equipReward, { teacherPreview: isTeacherStore }));
  });
  els.clubStoreContent.querySelectorAll("[data-preview-reward]").forEach(button => {
    button.addEventListener("click", () => openStoreRewardPreview(button.dataset.previewReward));
  });
}

function getProfileRewardClassList(stats = state.studentStats || getEmptyStudentStats()) {
  return [
    stats.equippedFrame ? `profile-frame-${stats.equippedFrame}` : "",
    stats.equippedBackground ? `profile-bg-${stats.equippedBackground}` : "",
    stats.equippedTitleEffect ? `title-effect-${stats.equippedTitleEffect}` : ""
  ].filter(Boolean).join(" ");
}

function applyRewardPageBackground(stats = state.studentStats || getEmptyStudentStats()) {
  const targets = [
    els.createView,
    els.feedView,
    els.myCuentosView,
    els.storeView
  ].filter(Boolean);
  targets.forEach(view => {
    view.className = view.className
      .split(/\s+/)
      .filter(className => className && !/^reward-page-bg/.test(className) && !/^reward-bg-/.test(className))
      .join(" ");
    if (stats?.equippedBackground) {
      view.classList.add("reward-page-bg", `reward-bg-${stats.equippedBackground}`);
    }
  });
}

function applyWritingDeskTheme(stats = state.studentStats || getEmptyStudentStats()) {
  const editor = els.writingEditor;
  if (!editor) return;
  editor.className = editor.className
    .split(/\s+/)
    .filter(className => className && !/^desk-theme-/.test(className) && className !== "writing-desk-theme")
    .join(" ");
  const deskTheme = stats?.equippedWritingDesk || "";
  if (deskTheme) {
    editor.classList.add("writing-desk-theme", `desk-theme-${deskTheme}`);
  }
}

function renderStoreProfilePreview(stats, isTeacherStore) {
  const frame = CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedFrame);
  const background = CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedBackground);
  const deskTheme = CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedWritingDesk);
  const effect = CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedTitleEffect);
  const classList = getProfileRewardClassList(stats);
  return `
    <section class="store-profile-preview student-achievement-profile ${classList}" aria-label="Vista previa del perfil">
      <div class="section-heading">
        <div>
          <p class="muted">${isTeacherStore ? "Vista previa docente" : "Vista previa de tu perfil"}</p>
          <h3>Perfil de escritor</h3>
        </div>
      </div>
      <div class="equipped-title-banner">
        <span>Título equipado</span>
        <strong>${escapeHtml((state.studentStats?.currentTitle || "Escritor del Club"))}</strong>
      </div>
      <div class="profile-reward-list">
        <span class="profile-reward-chip">${frame ? `${frame.emoji} ${escapeHtml(frame.name)}` : "🖼️ Sin marco equipado"}</span>
        <span class="profile-reward-chip">${background ? `${background.emoji} ${escapeHtml(background.name)}` : "🎨 Sin fondo equipado"}</span>
        <span class="profile-reward-chip">${deskTheme ? `${deskTheme.emoji} ${escapeHtml(deskTheme.name)}` : "✍️ Sin mesa equipada"}</span>
        <span class="profile-reward-chip">${effect ? `${effect.emoji} ${escapeHtml(effect.name)}` : "✨ Sin efecto equipado"}</span>
      </div>
    </section>
  `;
}

function renderWritingDeskPreview(stats = state.studentStats || getEmptyStudentStats()) {
  const deskTheme = stats?.equippedWritingDesk || "";
  const desk = CLUB_STORE_REWARDS.find(reward => reward.id === deskTheme);
  return `
    <section class="editor-section store-writing-desk-preview ${deskTheme ? `writing-desk-theme desk-theme-${deskTheme}` : ""}" aria-label="Vista previa de mesa de escritura">
      <div class="section-heading">
        <div>
          <p class="muted">Vista previa de mesa de escritura</p>
          <h3>${desk ? escapeHtml(desk.name) : "Mesa de escritura original"}</h3>
        </div>
      </div>
      <div class="student-writing-guide">
        <h3>Ideas para comenzar</h3>
        <ul>
          <li>Imagina un personaje con un secreto.</li>
          <li>Elige un lugar que cambie durante la historia.</li>
        </ul>
      </div>
      <div class="story-form">
        <label>Título del cuento<input value="Mi nueva historia" readonly></label>
        <label>Primer párrafo<textarea readonly>Hoy abrí mi cuaderno y descubrí una idea esperando ser escrita...</textarea></label>
      </div>
    </section>
  `;
}

function renderRewardCard(reward, stats) {
  const stateName = getRewardState(reward, stats);
  const canBuy = stateName === "available";
  const canEquip = ["owned", "teacher_unlocked"].includes(stateName);
  const isEquipped = stateName === "equipped";
  const requirement = reward.requiredTitle ? `<small>Requiere título: ${escapeHtml(reward.requiredTitle)}</small>` : `<small>Disponible para estudiantes</small>`;
  const action = isEquipped
    ? `<button class="secondary-button compact-button" type="button" disabled>Equipado</button>`
    : canEquip
      ? `<button class="primary-button compact-button" type="button" data-equip-reward="${reward.id}">Equipar</button>`
      : `<button class="primary-button compact-button" type="button" data-buy-reward="${reward.id}" ${canBuy ? "" : "disabled"}>Comprar</button>`;
  return `
    <article class="reward-card reward-${stateName} reward-category-${reward.category} reward-id-${reward.id}">
      <div class="reward-emoji" aria-hidden="true">${reward.emoji}</div>
      <div class="reward-card-body">
        <span class="reward-state">${getRewardStateLabel(stateName)}</span>
        <h3>${escapeHtml(reward.name)}</h3>
        <p>${escapeHtml(reward.description)}</p>
        <div class="reward-meta">
          <strong>Costo para estudiantes: ${reward.cost} ${PERGAMIN_ICON}</strong>
          ${requirement}
        </div>
      </div>
      <div class="reward-actions">
        ${action}
        <button class="secondary-button compact-button" type="button" data-preview-reward="${reward.id}">Vista previa</button>
      </div>
    </article>
  `;
}

function getPreviewStatsForReward(reward) {
  const baseStats = getStoreStatsForCurrentUser();
  const previewStats = normalizeStudentStats({
    ...baseStats,
    ownedRewards: [...(baseStats.ownedRewards || [])],
    pergaminTransactions: [...(baseStats.pergaminTransactions || [])]
  });

  if (reward.category === "frame") previewStats.equippedFrame = reward.id;
  if (reward.category === "background") previewStats.equippedBackground = reward.id;
  if (reward.category === "desk_theme") previewStats.equippedWritingDesk = reward.id;
  if (reward.category === "title_effect") previewStats.equippedTitleEffect = reward.id;

  return previewStats;
}

function openStoreRewardPreview(rewardId) {
  const reward = CLUB_STORE_REWARDS.find(item => item.id === rewardId && item.isActive !== false);
  if (!reward || !els.storePreviewDialog || !els.storePreviewContent) return;
  const previewStats = getPreviewStatsForReward(reward);
  const requirement = reward.requiredTitle
    ? `<strong>Requisito para estudiantes:</strong> ${escapeHtml(reward.requiredTitle)}`
    : `<strong>Requisito para estudiantes:</strong> sin requisito especial`;
  const previewNote = hasStaffPermissions()
    ? "Acceso docente: esta es una vista de prueba. No descuenta Pergaminos ni modifica tu equipamiento actual."
    : "Solo vista previa: mirar esta recompensa no la compra ni la equipa.";

  if (els.storePreviewTitle) els.storePreviewTitle.textContent = reward.name;
  els.storePreviewContent.innerHTML = `
    <section class="store-preview-summary">
      <div class="reward-emoji" aria-hidden="true">${reward.emoji}</div>
      <div>
        <span class="reward-state">${getRewardCategoryLabel(reward.category)}</span>
        <h3>${escapeHtml(reward.name)}</h3>
        <p>${escapeHtml(reward.description)}</p>
        <small><strong>Costo para estudiantes:</strong> ${reward.cost} Pergaminos</small>
        <small>${requirement}</small>
      </div>
    </section>
    ${reward.category === "desk_theme" ? renderWritingDeskPreview(previewStats) : renderStoreProfilePreview(previewStats, hasStaffPermissions())}
    <p class="muted-small store-preview-note">${previewNote}</p>
  `;
  els.storePreviewDialog.showModal();
  setTimeout(() => els.closeStorePreviewBtn?.focus(), 0);
}

function getRewardCategoryLabel(category) {
  if (category === "frame") return "Marco";
  if (category === "background") return "Fondo";
  if (category === "desk_theme") return "Mesa de escritura";
  if (category === "title_effect") return "Efecto";
  return "Recompensa";
}

function renderPergaminHistory(stats, isTeacherStore = false) {
  if (isTeacherStore) {
    return `<section class="pergamin-history"><h3>Registro docente</h3><p class="muted-small">Las pruebas docentes no descuentan Pergaminos. Las compras estudiantiles quedan registradas en cada perfil.</p></section>`;
  }
  const rows = (stats.pergaminTransactions || []).slice(0, 6);
  return `
    <section class="pergamin-history">
      <h3>Historial de Pergaminos</h3>
      ${rows.length ? rows.map(item => `
        <article>
          <span>${item.type === "spend" ? "Gasto" : "Ganancia"} · ${formatStoryDate(item.createdAt)}</span>
          <strong>${escapeHtml(cleanDisplayText(item.message || item.reason || "Movimiento de Pergaminos"))}</strong>
          <small>Saldo final: ${Number(item.balanceAfter || 0)} ${PERGAMIN_ICON}</small>
        </article>
      `).join("") : `<p class="muted-small">Aún no hay movimientos de Pergaminos.</p>`}
    </section>
  `;
}

async function purchaseReward(rewardId) {
  if (!isStudentRole()) return;
  const reward = CLUB_STORE_REWARDS.find(item => item.id === rewardId && item.isActive !== false);
  const stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  if (!reward) return alert("Esta recompensa no existe.");
  if (stats.ownedRewards.includes(reward.id)) return alert("Ya desbloqueaste esta recompensa.");
  if (!hasRequiredRewardTitle(reward, stats)) return alert(`Esta recompensa requiere el título "${reward.requiredTitle}".`);
  if (stats.pergaminsAvailable < reward.cost) {
    return alert("No tienes suficientes 📜 Pergaminos para desbloquear esta recompensa. Sigue escribiendo, leyendo y participando en el Club.");
  }
  stats.ownedRewards.push(reward.id);
  state.studentStats = stats;
  await addPergaminTransaction({
    type: "spend",
    amount: reward.cost,
    reason: `Compra de recompensa: ${reward.name}`,
    message: `Usaste ${reward.cost} 📜 Pergaminos para desbloquear ${reward.name}.`,
    actionKey: `purchase:${reward.id}`,
    silent: true
  });
  state.studentStats.ownedRewards = [...new Set([...(state.studentStats.ownedRewards || []), reward.id])];
  await persistStudentStats(state.studentStats);
  renderClubStore();
  showPergaminToast(`Has adquirido ${reward.name}.`, {
    type: "spend",
    title: "Recompensa desbloqueada",
    icon: reward.emoji || "&#127873;",
    actionLabel: "Equipar ahora",
    onAction: () => equipStoreReward(reward.id)
  });
}

async function equipStoreReward(rewardId, { teacherPreview = false } = {}) {
  const reward = CLUB_STORE_REWARDS.find(item => item.id === rewardId);
  if (!reward || (!isStudentRole() && !hasStaffPermissions())) return;
  const stats = teacherPreview ? getTeacherStorePreviewStats() : normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  if (!teacherPreview && !stats.ownedRewards.includes(reward.id)) return;
  if (reward.category === "frame") stats.equippedFrame = reward.id;
  if (reward.category === "background") stats.equippedBackground = reward.id;
  if (reward.category === "desk_theme") stats.equippedWritingDesk = reward.id;
  if (reward.category === "title_effect") stats.equippedTitleEffect = reward.id;
  if (!teacherPreview) {
    state.studentStats = stats;
    await persistStudentStats(stats);
    if (["frame", "title_effect"].includes(reward.category)) await updateCurrentUserStoryRewardDecorations(stats);
  } else if (typeof writeAdminActionLog === "function") {
    persistTeacherStorePreviewStats(stats);
    await writeAdminActionLog({
      storyId: "",
      storyTitle: reward.name,
      originalAuthorId: "",
      originalAuthorName: "",
      courseId: "",
      previousStatus: "preview",
      action: "reward_preview",
      performedByRole: state.role || "teacher_admin",
      performedByName: state.name || "Docente administrador",
      performedById: state.email || state.rut || "",
      performedAt: new Date().toISOString(),
      reason: `Docente administrador equipÃ³ ${reward.name} en modo vista previa.`,
      votesCount: 0,
      averageRating: 0
    });
  } else if (teacherPreview) {
    persistTeacherStorePreviewStats(stats);
  }
  renderStudentAchievementProfile();
  applyWritingDeskTheme(stats);
  renderStories();
  renderMyCuentos();
  renderClubStore();
  showPergaminToast(teacherPreview
    ? `Docente administrador equipÃ³ ${reward.name} en modo vista previa.`
    : `Has equipado ${reward.name} en tu perfil.`, {
      type: "equip",
      title: "Personalizaci\u00F3n equipada",
      icon: reward.emoji || "&#10024;"
    });
}

async function updateCurrentUserStoryRewardDecorations(stats = state.studentStats || getEmptyStudentStats()) {
  if (!isStudentRole()) return;
  const authorEquippedFrame = stats.equippedFrame || "";
  const authorEquippedTitleEffect = stats.equippedTitleEffect || "";
  const userKeys = [state.email, state.rut, state.name].filter(Boolean).map(value => String(value).toLowerCase());
  state.stories = (state.stories || []).map(story => {
    const storyKeys = [story.authorId, story.authorEmail, story.ownerEmail, story.createdBy, story.email, story.author]
      .filter(Boolean)
      .map(value => String(value).toLowerCase());
    return storyKeys.some(key => userKeys.includes(key)) ? { ...story, authorEquippedFrame, authorEquippedTitleEffect } : story;
  });
  state.drafts = (state.drafts || []).map(draft => ({ ...draft, authorEquippedFrame, authorEquippedTitleEffect }));

  if (!state.firebase) {
    persistLocalStories();
    localStorage.setItem("drafts_local_" + (state.email || state.rut || state.name), JSON.stringify(state.drafts));
    return;
  }

  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  const updatePromises = [];
  const seenStoryIds = new Set();
  const addStoryUpdate = snapshot => {
    snapshot.docs.forEach(docSnap => {
      if (seenStoryIds.has(docSnap.id)) return;
      seenStoryIds.add(docSnap.id);
      updatePromises.push(firestore.updateDoc(docSnap.ref, {
        authorEquippedFrame,
        authorEquippedTitleEffect
      }));
    });
  };

  try {
    const storiesRef = firestore.collection(db, "stories");
    if (state.email) {
      addStoryUpdate(await firestore.getDocs(firestore.query(storiesRef, firestore.where("authorEmail", "==", state.email))));
      addStoryUpdate(await firestore.getDocs(firestore.query(storiesRef, firestore.where("authorId", "==", state.email))));
    }
    if (state.rut) {
      addStoryUpdate(await firestore.getDocs(firestore.query(storiesRef, firestore.where("authorId", "==", state.rut))));
    }
    await Promise.all(updatePromises);

    if (state.email) {
      const draftsRef = firestore.collection(db, "users", state.email, "drafts");
      const draftSnap = await firestore.getDocs(draftsRef);
      await Promise.all(draftSnap.docs.map(docSnap => firestore.updateDoc(docSnap.ref, {
        authorEquippedFrame,
        authorEquippedTitleEffect
      })));
    }
  } catch (error) {
    console.info("No se pudieron actualizar los estilos de cuentos del estudiante.", error);
  }
}

function renderStudentAchievementProfile() {
  if (!els.studentAchievementProfile || !els.studentAchievementContent) return;
  const visible = isStudentRole() && Boolean(state.name);
  els.studentAchievementProfile.hidden = !visible;
  if (!visible) return;

  state.studentStats = refreshStudentStatsFromStories(state.studentStats || getEmptyStudentStats());
  const stats = state.studentStats;
  applyRewardPageBackground(stats);
  applyWritingDeskTheme(stats);
  applyStudentProfileRewardClasses(stats);
  const unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  const currentTitle = stats.currentTitle || unlockedTitles[unlockedTitles.length - 1] || "";
  const completedCount = Number(stats.completedChallengesCount || stats.completedChallengeIds?.length || 0);
  const availableChallenges = getAvailableStudentChallenges();
  const titleRules = getStudentTitleCatalog();
  const unlockedSet = new Set(unlockedTitles.map(title => String(title).toLowerCase()));
  const earnedTitles = [
    ...titleRules.filter(rule => unlockedSet.has(String(rule.name).toLowerCase())),
    ...unlockedTitles
      .filter(title => !titleRules.some(rule => String(rule.name).toLowerCase() === String(title).toLowerCase()))
      .map(title => ({ id: `earned-${title}`, name: title, requiredCompletedChallenges: 0, status: "active" }))
  ];
  const pendingTitles = titleRules.filter(rule => !unlockedSet.has(String(rule.name).toLowerCase()));
  const earnedList = earnedTitles.length
    ? earnedTitles.map(rule => {
        const isEquipped = currentTitle === rule.name;
        const required = Number(rule.requiredCompletedChallenges || 0);
        const linkedChallenge = rule.challengeId ? availableChallenges.find(challenge => challenge.id === rule.challengeId) : null;
        const progressText = linkedChallenge ? getChallengeProgressLabel(linkedChallenge, getChallengeProgress(linkedChallenge, stats)) : `${required} desaf\u00edo${required === 1 ? "" : "s"} requerido${required === 1 ? "" : "s"}`;
        return `<article class="achievement-title-card is-earned">
          <div>
            <strong class="title-gradient">${escapeHtml(rule.name)}</strong>
            <span>${escapeHtml(progressText)}</span>
          </div>
          <button class="secondary-button compact-button" type="button" data-equip-title="${escapeHtml(rule.name)}" ${isEquipped ? "disabled" : ""}>${isEquipped ? "Equipado" : "Equipar t\u00edtulo"}</button>
        </article>`;
      }).join("")
    : `<p class="muted-small">A\u00fan no tienes t\u00edtulos desbloqueados. Completa desaf\u00edos publicados por tu docente para conseguirlos.</p>`;
  const pendingList = pendingTitles.length
    ? pendingTitles.map(rule => {
        const linkedChallenge = rule.challengeId ? availableChallenges.find(challenge => challenge.id === rule.challengeId) : null;
        const required = Number(rule.requiredCompletedChallenges || 0);
        const remaining = Math.max(required - completedCount, 0);
        const progressText = linkedChallenge ? getChallengeProgressLabel(linkedChallenge, getChallengeProgress(linkedChallenge, stats)) : `Faltan ${remaining} desaf\u00edo${remaining === 1 ? "" : "s"} para conseguirlo`;
        return `<article class="achievement-title-card is-locked">
          <div>
            <strong>${escapeHtml(rule.name)}</strong>
            <span>${escapeHtml(progressText)}</span>
          </div>
          <span class="achievement-lock-label">No conseguido</span>
        </article>`;
      }).join("")
    : `<p class="muted-small">No hay t\u00edtulos pendientes en este momento.</p>`;
  const earnedHint = earnedTitles.length > 3 ? `<p class="achievement-list-hint">Desliza para ver m\u00e1s t\u00edtulos.</p>` : "";
  const pendingHint = pendingTitles.length > 3 ? `<p class="achievement-list-hint">Desliza para ver m\u00e1s t\u00edtulos.</p>` : "";
  const challengeList = availableChallenges.length
    ? availableChallenges.map(challenge => {
        const progress = getChallengeProgress(challenge, stats);
        const requiredParts = [
          challenge.suggestedCharacter && `Personaje: ${challenge.suggestedCharacter}`,
          challenge.suggestedPlace && `Lugar: ${challenge.suggestedPlace}`,
          challenge.suggestedObject && `Objeto: ${challenge.suggestedObject}`,
          challenge.specialCondition && `Condici\u00f3n: ${challenge.specialCondition}`,
          challenge.keyword && `Palabra clave: ${challenge.keyword}`
        ].filter(Boolean);
        return `<article class="achievement-challenge-card">
          <div>
            <strong>${escapeHtml(challenge.title || "Desaf\u00edo sin t\u00edtulo")}</strong>
            <p>${escapeHtml(challenge.description || "Escribe un cuento que cumpla este desaf\u00edo.")}</p>
            ${requiredParts.length ? `<span>${escapeHtml(requiredParts.join(" · "))}</span>` : ""}
          </div>
          <div class="achievement-progress-wrap" aria-label="Progreso ${progress.current} de ${progress.target}">
            <div class="achievement-progress-meta">
              <span>${progress.current} / ${progress.target}</span>
              <span>${progress.complete ? "Completado" : `Faltan ${progress.remaining}`}</span>
            </div>
            <div class="achievement-progress-bar"><span style="width:${progress.percent}%"></span></div>
          </div>
          ${challenge.isDefaultChallenge ? `<small>Desaf\u00edo base</small>` : `<small>Desaf\u00edo docente</small>`}
        </article>`;
      }).join("")
    : `<p class="muted-small">No hay desaf\u00edos activos para tu curso en este momento.</p>`;
  const equippedRewards = [
    stats.equippedFrame && CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedFrame),
    stats.equippedBackground && CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedBackground),
    stats.equippedWritingDesk && CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedWritingDesk),
    stats.equippedTitleEffect && CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedTitleEffect)
  ].filter(Boolean);
  const customizationList = equippedRewards.length
    ? equippedRewards.map(reward => `<span class="profile-reward-chip">${reward.emoji} ${escapeHtml(reward.name)}</span>`).join("")
    : `<span class="muted-small">Aún no has equipado recompensas visuales.</span>`;

  els.studentAchievementContent.innerHTML = `
    ${renderPergaminBalanceCard()}
    <div class="achievement-stat-grid">
      <article>
        <span>Desaf\u00edos completados</span>
        <strong>${completedCount}</strong>
      </article>
      <article>
        <span>Cuentos publicados</span>
        <strong>${Number(stats.publishedStoriesCount || 0)}</strong>
      </article>
      <article>
        <span>T\u00edtulo actual</span>
        <strong class="${currentTitle ? "title-gradient" : ""}">${escapeHtml(currentTitle || "Sin t\u00edtulo a\u00fan")}</strong>
      </article>
    </div>
    <div class="equipped-title-banner">
      <span>Titulo equipado</span>
      <strong class="${currentTitle ? "title-gradient" : ""}">${escapeHtml(currentTitle || "Aun no has equipado un titulo")}</strong>
    </div>
    <section class="student-customization-panel">
      <div>
        <h3>Personalización del perfil</h3>
        <p class="muted-small">Recompensas compradas en la Tienda del Club.</p>
      </div>
      <div class="profile-reward-list">${customizationList}</div>
    </section>
    <div class="achievement-title-columns">
      <section class="achievement-title-panel" aria-label="T\u00edtulos conseguidos">
        <h3>T\u00edtulos conseguidos <span>${earnedTitles.length}</span></h3>
        ${earnedHint}
        <div class="achievement-title-list">${earnedList}</div>
      </section>
      <section class="achievement-title-panel" aria-label="T\u00edtulos no conseguidos">
        <h3>T\u00edtulos no conseguidos <span>${pendingTitles.length}</span></h3>
        ${pendingHint}
        <div class="achievement-title-list">${pendingList}</div>
      </section>
    </div>
    <section class="achievement-challenge-section" aria-label="Desaf\u00edos disponibles">
      <h3>Desaf\u00edos disponibles</h3>
      <div class="achievement-challenge-list">${challengeList}</div>
    </section>
  `;
  els.studentAchievementContent.querySelectorAll("[data-equip-title]").forEach(button => {
    button.addEventListener("click", () => equipStudentTitle(button.dataset.equipTitle));
  });
}

function applyStudentProfileRewardClasses(stats = state.studentStats || getEmptyStudentStats()) {
  if (!els.studentAchievementProfile) return;
  const profile = els.studentAchievementProfile;
  profile.className = profile.className
    .split(/\s+/)
    .filter(className => className && !/^(profile-frame-|profile-bg-|title-effect-)/.test(className))
    .join(" ");
  getProfileRewardClassList(stats).split(/\s+/).filter(Boolean).forEach(className => profile.classList.add(className));
}

async function equipStudentTitle(titleName) {
  const title = String(titleName || "").trim();
  if (!title || !isStudentRole()) return;
  const statsKey = getCurrentStudentStatsKey();
  const stats = state.studentStats || getEmptyStudentStats();
  const unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  if (!unlockedTitles.includes(title)) return;

  state.studentStats = {
    ...stats,
    unlockedTitles,
    currentTitle: title,
    lastUpdated: new Date().toISOString()
  };
  renderStudentAchievementProfile();

  if (state.firebase && statsKey) {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    try {
      await firestore.setDoc(firestore.doc(db, "studentStats", statsKey), {
        currentTitle: title,
        lastUpdated: firestore.serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.info("No se pudo equipar el t\u00edtulo en Firebase.", error);
    }
  } else if (statsKey) {
    localStorage.setItem("student_stats_" + statsKey, JSON.stringify(state.studentStats));
  }
}

function showTitleUnlockCard(titleName) {
  const title = String(titleName || "").trim();
  if (!title) return;
  showPergaminToast(`Has desbloqueado el t\u00EDtulo "${title}".`, {
    type: "title",
    title: "T\u00EDtulo desbloqueado",
    icon: "&#127942;",
    actionLabel: "Equipar t\u00EDtulo",
    onAction: () => equipStudentTitle(title)
  });
}

async function processStoryChallenges(story) {
  if (!isStudentRole()) return;
  
  const course = story.course || state.course || "Sin curso";
  const activeChallenges = (state.challenges || []).filter(c => {
    const assignedCourses = Array.isArray(c.assignedCourses) ? c.assignedCourses : ["all"];
    return c.status === "active" && (assignedCourses.includes("all") || assignedCourses.includes(course));
  });

  let studentStats = state.studentStats || getEmptyStudentStats();

  if (state.firebase) {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    try {
      const statsDoc = await firestore.getDoc(firestore.doc(db, "studentStats", story.authorId));
      if (statsDoc.exists()) studentStats = { ...studentStats, ...statsDoc.data() };
    } catch (e) {}
  } else {
    studentStats = JSON.parse(localStorage.getItem("student_stats_" + story.authorId) || JSON.stringify(studentStats));
  }
  studentStats = normalizeStudentStats(studentStats);
  const completedBefore = new Set(studentStats.completedChallengeIds || []);
  studentStats.publishedStoriesCount++;
  studentStats.oracleUsesCount += Array.isArray(story.oracleResults) ? story.oracleResults.length : 0;

  let newlyCompleted = false;
  const newlyUnlockedTitles = [];
  const newlyCompletedChallengeIds = [];
  for (const challenge of activeChallenges) {
    if (studentStats.completedChallengeIds.includes(challenge.id)) continue;

    if (challenge.type === "keyword" && challenge.keyword) {
      const keyword = normalizeTextForChallenge(challenge.keyword);
      if (normalizeTextForChallenge(`${story.title} ${story.body}`).includes(keyword)) {
        studentStats.challengeProgress[challenge.id] = Math.max(Number(studentStats.challengeProgress[challenge.id] || 0), 1);
      }
    } else if (!challenge.type && checkStoryAgainstChallenge(story.title, story.body, challenge)) {
      studentStats.challengeProgress[challenge.id] = 1;
    }

    const progress = getChallengeProgress(challenge, studentStats);
    if (progress.complete) {
      studentStats.completedChallengeIds.push(challenge.id);
      if (challenge.rewardTitle && !studentStats.unlockedTitles.includes(challenge.rewardTitle)) {
        studentStats.unlockedTitles.push(challenge.rewardTitle);
        newlyUnlockedTitles.push(challenge.rewardTitle);
      }
      newlyCompleted = true;
      newlyCompletedChallengeIds.push(challenge.id);
      story.challengeId = challenge.id;
      story.completedChallenge = true;
    }
  }

  const evaluated = evaluateStudentChallengeCompletion(studentStats);
  studentStats = evaluated.stats;
  newlyCompleted = newlyCompleted || evaluated.changed;
  newlyUnlockedTitles.push(...(evaluated.unlockedTitles || []));
  (studentStats.completedChallengeIds || []).forEach(challengeId => {
    if (!completedBefore.has(challengeId) && !newlyCompletedChallengeIds.includes(challengeId)) {
      newlyCompletedChallengeIds.push(challengeId);
    }
  });
  studentStats.lastUpdated = new Date().toISOString();
  
  if (newlyCompleted && state.titleRules) {
    const activeTitles = state.titleRules.filter(t => t.status === "active");
    activeTitles.sort((a, b) => a.requiredCompletedChallenges - b.requiredCompletedChallenges);
    for (const title of activeTitles) {
      if (studentStats.completedChallengesCount >= title.requiredCompletedChallenges && !studentStats.unlockedTitles.includes(title.name)) {
        studentStats.unlockedTitles.push(title.name);
        newlyUnlockedTitles.push(title.name);
        story.unlockedTitleAtPublish = title.name;
      }
    }
  }
  if (!studentStats.currentTitle) {
    studentStats.currentTitle = studentStats.unlockedTitles[studentStats.unlockedTitles.length - 1] || "";
  }
  if (studentStats.currentTitle) story.authorTitle = studentStats.currentTitle;

  if (state.firebase) {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    try {
      await firestore.setDoc(firestore.doc(db, "studentStats", story.authorId), studentStats, { merge: true });
    } catch (e) {}
  } else {
    localStorage.setItem("student_stats_" + story.authorId, JSON.stringify(studentStats));
  }
  state.studentStats = studentStats;
  for (const challengeId of newlyCompletedChallengeIds) {
    await addPergaminTransaction({
      type: "earn",
      amount: 30,
      reason: "DesafÃ­o narrativo completado",
      message: "Ganaste 30 📜 Pergaminos por completar un desafÃ­o narrativo.",
      relatedStoryId: story.id || "",
      actionKey: `challenge:${challengeId}`
    });
  }
  renderStudentAchievementProfile();
  [...new Set(newlyUnlockedTitles)].forEach(showTitleUnlockCard);
}


