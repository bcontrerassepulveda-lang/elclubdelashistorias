const state = {
  name: "",
  role: "", // roles compatibles: estudiante/student, teacher/docente, admin/teacher_admin
  rut: "",
  email: "",
  course: "",
  assignedCourses: [],
  activeChatCourse: "",
  staffCollaborators: [],
  allStudents: [],
  studentAccessKey: "club123",
  docenteAccessKey: "docentes123",
  stories: [],
  firebase: null,
  unsubscribeStories: null,
  unsubscribeCourseChat: null,
  courseChatMessages: [],
  presenceTimer: null,
  unsubscribePresence: null,
  selectedFile: null,
  selectedExcelFile: null,
  importPreview: null,
  challenges: [],
  titleRules: [],
  studentStats: null,
  spellReviewLogs: [],
  teacherStorePreview: null,
  adminDrafts: [],
  drafts: [],
  editingDraftId: null,
  driveUploadEndpoint: "",
  driveFolderUrl: "",
  spellReview: {
    status: "not_run",
    fingerprint: "",
    detected: 0,
    corrected: 0,
    pending: 0
  },
  currentView: "crear",
  currentRoute: "crear",
  currentRouteScrollToEditor: false
};

const modularResources = {
  constants: null,
  permissions: null,
  auth: null,
  firebase: null,
  games: null,
  state: null,
  storyService: null,
  storyUi: null,
  storyValidation: null,
  storyQueries: null,
  userQueries: null,
  courseQueries: null,
  statsQueries: null,
  feedbackService: null,
  pergaminsService: null,
  rewardsService: null,
  titlesService: null,
  auditService: null
};

const PERGAMIN_ICON = "\u{1F4DC}";
const ALLOW_CLIENT_ECONOMY_FALLBACK = false;
const APP_LOADER_MIN_VISIBLE_MS = 3000;
const APP_ROUTE_LOADER_MIN_VISIBLE_MS = 500;
const STUDENT_STORY_PUBLICATION_COOLDOWN_MS = 60 * 60 * 1000;
let appLoaderHideTimer = null;
let appLoaderShownAt = 0;

function isClientEconomyFallbackAllowed() {
  try {
    return ALLOW_CLIENT_ECONOMY_FALLBACK === true
      || window.ALLOW_CLIENT_ECONOMY_FALLBACK === true
      || localStorage.getItem("allow_client_economy_fallback") === "true";
  } catch (error) {
    return false;
  }
}

function setAppLoader({ title = "Abriendo las puertas del Club", text = "Preparando cuentos, pergaminos y mundos secretos...", progress = 34 } = {}) {
  if (!els.appLoader) return;
  window.clearTimeout(appLoaderHideTimer);
  const startsNewCycle = els.appLoader.hidden
    || !els.appLoader.classList.contains("is-active")
    || els.appLoader.classList.contains("is-leaving")
    || !appLoaderShownAt;
  if (startsNewCycle) appLoaderShownAt = Date.now();
  if (els.appLoaderTitle) els.appLoaderTitle.textContent = title;
  if (els.appLoaderText) els.appLoaderText.textContent = text;
  if (els.appLoaderProgress) els.appLoaderProgress.style.width = `${Math.max(8, Math.min(Number(progress || 34), 100))}%`;
  els.appLoader.hidden = false;
  els.appLoader.classList.remove("is-leaving");
  els.appLoader.classList.add("is-active");
  document.body.classList.add("app-is-loading");
}

function hideAppLoader({ title = "Todo listo", text = "Bienvenido al Club.", delay = 260, minVisible = APP_LOADER_MIN_VISIBLE_MS } = {}) {
  if (!els.appLoader) return;
  if (els.appLoaderTitle) els.appLoaderTitle.textContent = title;
  if (els.appLoaderText) els.appLoaderText.textContent = text;
  if (els.appLoaderProgress) els.appLoaderProgress.style.width = "100%";
  window.clearTimeout(appLoaderHideTimer);
  const elapsed = appLoaderShownAt ? Date.now() - appLoaderShownAt : 0;
  const waitForMinimum = Math.max(0, Number(minVisible || 0) - elapsed);
  const finalDelay = Math.max(Number(delay || 0), waitForMinimum);
  appLoaderHideTimer = window.setTimeout(() => {
    els.appLoader.classList.add("is-leaving");
    els.appLoader.classList.remove("is-active");
    document.body.classList.remove("app-is-loading");
    appLoaderHideTimer = window.setTimeout(() => {
      if (!els.appLoader.classList.contains("is-active")) {
        els.appLoader.hidden = true;
        appLoaderShownAt = 0;
      }
    }, 820);
  }, finalDelay);
}

const els = {
  appLoader: document.querySelector("#appLoader"),
  appLoaderTitle: document.querySelector("#appLoaderTitle"),
  appLoaderText: document.querySelector("#appLoaderText"),
  appLoaderProgress: document.querySelector("#appLoaderProgress"),
  syncStatus: document.querySelector("#syncStatus"),
  onlineCount: document.querySelector("#onlineCount"),
  userSummary: document.querySelector("#userSummary"),
  userSummaryName: document.querySelector("#userSummaryName"),
  userSummaryTitle: document.querySelector("#userSummaryTitle"),
  userSummaryBadge: document.querySelector("#userSummaryBadge"),
  userSummaryDetails: document.querySelector("#userSummaryDetails"),
  notificationCenter: document.querySelector("#notificationCenter"),
  notificationBellBtn: document.querySelector("#notificationBellBtn"),
  notificationBadge: document.querySelector("#notificationBadge"),
  notificationPanel: document.querySelector("#notificationPanel"),
  notificationList: document.querySelector("#notificationList"),
  markNotificationsReadBtn: document.querySelector("#markNotificationsReadBtn"),
  createTab: document.querySelector("#createTab"),
  writingTab: document.querySelector("#writingTab"),
  savedTab: document.querySelector("#savedTab"),
  gamesTab: document.querySelector("#gamesTab"),
  myCuentosTab: document.querySelector("#myCuentosTab"),
  storeTab: document.querySelector("#storeTab"),
  docenteTab: document.querySelector("#docenteTab"),
  miNivelTab: document.querySelector("#miNivelTab"),
  miNivelView: document.querySelector("#mi-nivel"),
  
  studentsTab: document.querySelector("#studentsTab"),
  coursesTab: document.querySelector("#coursesTab"),
  challengesTab: document.querySelector("#challengesTab"),
  teamTab: document.querySelector("#teamTab"),
  settingsTab: document.querySelector("#settingsTab"),
  historyTab: document.querySelector("#historyTab"),
  importTab: document.querySelector("#importTab"),
  createView: document.querySelector("#crear"),
  feedView: document.querySelector("#guardados"),
  gamesView: document.querySelector("#juegos"),
  platformGameDialog: document.querySelector("#platformGameDialog"),
  platformGameFrame: document.querySelector("#platformGameFrame"),
  platformGameDialogTitle: document.querySelector("#platformGameDialogTitle"),
  closePlatformGameBtn: document.querySelector("#closePlatformGameBtn"),
  magicBookDialog: document.querySelector("#magicBookDialog"),
  magicBookFrame: document.querySelector("#magicBookFrame"),
  magicBookDialogTitle: document.querySelector("#magicBookDialogTitle"),
  closeMagicBookBtn: document.querySelector("#closeMagicBookBtn"),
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
  storyWordCount: document.querySelector("#storyWordCount"),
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
  completeClassicDialog: document.querySelector("#completeClassicDialog"),
  completeClassicTitle: document.querySelector("#completeClassicTitle"),
  completeClassicBody: document.querySelector("#completeClassicBody"),
  closeCompleteClassicBtn: document.querySelector("#closeCompleteClassicBtn"),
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
  dialogParagraphCommentBtn: document.querySelector("#dialogParagraphCommentBtn"),
  paragraphCommentDialog: document.querySelector("#paragraphCommentDialog"),
  closeParagraphCommentBtn: document.querySelector("#closeParagraphCommentBtn"),
  cancelParagraphCommentBtn: document.querySelector("#cancelParagraphCommentBtn"),
  paragraphPreviewText: document.querySelector("#paragraphPreviewText"),
  paragraphCommentForm: document.querySelector("#paragraphCommentForm"),
  paragraphCommentText: document.querySelector("#paragraphCommentText"),
  revisionWorkspaceDialog: document.querySelector("#revisionWorkspaceDialog"),
  closeRevisionWorkspaceBtn: document.querySelector("#closeRevisionWorkspaceBtn"),
  revisionWorkspaceTitle: document.querySelector("#revisionWorkspaceTitle"),
  revisionDocumentText: document.querySelector("#revisionDocumentText"),
  revisionAnnotationForm: document.querySelector("#revisionAnnotationForm"),
  revisionSelectedText: document.querySelector("#revisionSelectedText"),
  revisionAnnotationComment: document.querySelector("#revisionAnnotationComment"),
  revisionAnnotationsList: document.querySelector("#revisionAnnotationsList"),
  feedbackDialog: document.querySelector("#feedbackDialog"),
  feedbackForm: document.querySelector("#feedbackForm"),
  closeFeedbackBtn: document.querySelector("#closeFeedbackBtn"),
  cancelFeedbackBtn: document.querySelector("#cancelFeedbackBtn"),
  feedbackStrengths: document.querySelector("#feedbackStrengths"),
  feedbackToImprove: document.querySelector("#feedbackToImprove"),
  feedbackSuggestions: document.querySelector("#feedbackSuggestions"),
  feedbackGeneral: document.querySelector("#feedbackGeneral"),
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
  
  // Elementos de importación Excel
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
  adminStudentProfilePanel: document.getElementById("adminStudentProfilePanel"),
  cursoColegio: document.getElementById("cursoColegio"),
  cursoNivel: document.getElementById("cursoNivel"),
  cursoLetra: document.getElementById("cursoLetra"),
  filterColegio: document.getElementById("filterColegio"),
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
  filterOracle: document.getElementById("filterOracle"),
  filterCourse: document.getElementById("filterCourse"),
  filterDateFrom: document.getElementById("filterDateFrom"),
  filterDateTo: document.getElementById("filterDateTo"),
  filterKeyword: document.getElementById("filterKeyword"),
  applyFiltersBtn: document.getElementById("applyFiltersBtn"),
  clearFiltersBtn: document.getElementById("clearFiltersBtn"),
  courseChatCard: document.getElementById("courseChatCard"),
  courseChatToggleBtn: document.getElementById("courseChatToggleBtn"),
  courseChatCloseBtn: document.getElementById("courseChatCloseBtn"),
  courseChatTitle: document.getElementById("courseChatTitle"),
  courseChatBadge: document.getElementById("courseChatBadge"),
  courseChatCoursePicker: document.getElementById("courseChatCoursePicker"),
  courseChatCourseSelect: document.getElementById("courseChatCourseSelect"),
  courseChatMessages: document.getElementById("courseChatMessages"),
  courseChatForm: document.getElementById("courseChatForm"),
  courseChatInput: document.getElementById("courseChatInput"),
  courseChatSendBtn: document.getElementById("courseChatSendBtn"),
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
  staffCollaboratorsList: document.getElementById("staffCollaboratorsList"),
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
  spellingMistakesSummary: document.getElementById("spellingMistakesSummary"),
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
  deleteCourseSelect: document.getElementById("deleteCourseSelect"),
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
  studentProfessionalCollection: document.getElementById("studentProfessionalCollection"),
  studentProfessionalCollectionContent: document.getElementById("studentProfessionalCollectionContent"),
  studentTitlesShowcase: document.getElementById("studentTitlesShowcase"),
  studentTitlesShowcaseContent: document.getElementById("studentTitlesShowcaseContent"),
  clubStoreBalance: document.getElementById("clubStoreBalance"),
  clubStoreContent: document.getElementById("clubStoreContent"),
  clubStoreSubtitle: document.getElementById("clubStoreSubtitle"),
  storePreviewDialog: document.getElementById("storePreviewDialog"),
  storePreviewTitle: document.getElementById("storePreviewTitle"),
  storePreviewContent: document.getElementById("storePreviewContent"),
  closeStorePreviewBtn: document.getElementById("closeStorePreviewBtn"),
  mascotNameDialog: document.getElementById("mascotNameDialog"),
  mascotNameForm: document.getElementById("mascotNameForm"),
  mascotNameTitle: document.getElementById("mascotNameTitle"),
  mascotNameHelp: document.getElementById("mascotNameHelp"),
  mascotNameInput: document.getElementById("mascotNameInput"),
  cancelMascotNameBtn: document.getElementById("cancelMascotNameBtn"),
  storyMascot: document.getElementById("storyMascot"),
  mascotCharacter: document.getElementById("mascotCharacter"),
  mascotImage: document.getElementById("mascotImage"),
  mascotName: document.getElementById("mascotName"),
  mascotSpeech: document.getElementById("mascotSpeech"),
  mascotRestBtn: document.getElementById("mascotRestBtn"),
  mascotWakeBtn: document.getElementById("mascotWakeBtn"),
  
  themePink: document.getElementById("themePink"),
  themeBlue: document.getElementById("themeBlue"),
  themeCooldown: document.getElementById("themeCooldown"),
};

const WRITING_MODES = {
  free: {
    label: "Escritura libre",
    description: "Escribe desde cero usando la mesa actual. Puedes usar el Oraculo o Heroes y villanos si necesitas inspiracion.",
    placeholder: "Escribe tu historia aqui...",
    guideTitle: "Antes de escribir, piensa",
    questions: ["Quien sera tu personaje?", "Donde ocurre la historia?", "Que problema tendra?", "Como terminara?"],
    skills: ["estructura", "coherencia", "vocabulario"]
  },
  oracle: {
    label: "Desafio del Oraculo",
    description: "Usa el Oraculo para recibir una idea inicial y transformarla en un cuento propio.",
    placeholder: "Escribe un cuento usando la idea que te entrego el Oraculo...",
    guideTitle: "Convierte la idea del Oraculo en historia",
    questions: ["Que idea del Oraculo usaras?", "Como la convertiras en un problema narrativo?", "Que detalle inesperado agregara tu imaginacion?", "Como cerraras la aventura?"],
    skills: ["inspiracion", "coherencia", "estructura"]
  },
  forge: {
    label: "Heroes y villanos",
    description: "Crea o usa personajes de la Forja para escribir una historia con conflicto claro.",
    placeholder: "Escribe una historia donde un heroe, un villano o ambos cambien el destino del relato...",
    guideTitle: "Prepara tus personajes",
    questions: ["Quien sera el heroe o protagonista?", "Que quiere conseguir?", "Quien o que se opone?", "Como cambia el personaje al final?"],
    skills: ["personajes", "conflicto", "dialogo"]
  },
  image: {
    label: "Cuento con imagen",
    description: "Adjunta una imagen y escribe un cuento inspirado en lo que ves o imaginas.",
    placeholder: "Observa la imagen, imagina que acaba de ocurrir algo y empieza tu cuento...",
    guideTitle: "Lee la imagen como escritor",
    questions: ["Que se ve en la imagen?", "Que no se ve, pero podria estar pasando?", "Quien aparece o falta en la escena?", "Que cambia desde el inicio al final?"],
    skills: ["descripcion", "vocabulario", "coherencia"]
  },
  ending: {
    label: "Final alternativo",
    description: "Escribe un nuevo final para una historia propia o conocida, cuidando que tenga sentido.",
    placeholder: "Escribe un final distinto: puede ser feliz, misterioso, circular, inesperado o abierto...",
    guideTitle: "Disena otro final",
    questions: ["Que final quieres cambiar?", "Que decision distinta tomara el personaje?", "Que consecuencia tendra ese cambio?", "Que emocion dejara el cierre?"],
    skills: ["finales", "coherencia", "revision"]
  },
  revision: {
    label: "Reescritura",
    description: "Mejora un cuento existente: ordena, agrega detalles, cambia conectores o fortalece el final.",
    placeholder: "Pega o continua un cuento y reescribelo mejorando una parte importante...",
    guideTitle: "Mejora tu version",
    questions: ["Que parte necesita mejorar?", "Que frase puedes hacer mas clara?", "Que conector ayudara a unir mejor las ideas?", "Que detalle nuevo hara mas fuerte el cuento?"],
    skills: ["revision", "conectores", "coherencia"]
  },
  collaborative: {
    label: "Cuento colaborativo",
    description: "Construye una historia por turnos con tu curso, cuidando que cada parte conecte con la anterior.",
    placeholder: "Escribe solo la parte que corresponde al turno actual...",
    guideTitle: "Escribe con tu curso",
    questions: ["Que parte te corresponde escribir?", "Como conectaras con lo anterior?", "Que detalle nuevo aportaras?", "Que no debes resolver todavia?"],
    skills: ["colaboracion", "coherencia", "estructura"]
  }
};

let currentWritingMode = "free";
let selectedImagePromptId = "";
let selectedEndingPromptId = "";
let selectedRewriteStoryId = "";
let selectedRewriteAction = "new-version";
let selectedCollaborativeTemplateId = "classic";
let selectedCollaborativeStoryId = "";
let writingModeDrafts = {};
let currentOracleResults = [];
let currentOracleQuestion = "";
let currentCharacterForges = [];
let inspirationToolsReady = false;

const IMAGE_STORY_PROMPTS = [
  { id: "lighthouse", title: "El faro encendido", hint: "Una luz aparece en medio de la niebla.", scene: "url(assets/story-prompts/lighthouse.png)" },
  { id: "forest-door", title: "La puerta del bosque", hint: "Alguien encuentra una entrada secreta.", scene: "url(assets/story-prompts/forest-door.png)" },
  { id: "moon-train", title: "El tren de la luna", hint: "Un anden aparece solo de noche.", scene: "url(assets/story-prompts/moon-train.png)" },
  { id: "tiny-city", title: "La ciudad diminuta", hint: "Una ciudad cabe dentro de una caja.", scene: "url(assets/story-prompts/tiny-city.png)" },
  { id: "river-map", title: "El mapa del rio", hint: "El agua dibuja un camino nuevo.", scene: "url(assets/story-prompts/river-map.png)" },
  { id: "library-night", title: "La biblioteca nocturna", hint: "Los libros despiertan cuando todos duermen.", scene: "url(assets/story-prompts/library-night.png)" },
  { id: "cloud-island", title: "La isla nube", hint: "Una isla flota sobre el patio.", scene: "url(assets/story-prompts/cloud-island.png)" },
  { id: "forgotten-robot", title: "El robot olvidado", hint: "Un robot pequeño recuerda una promesa.", scene: "url(assets/story-prompts/forgotten-robot.png)" },
  { id: "market-stars", title: "El mercado de estrellas", hint: "Cada puesto vende un brillo distinto.", scene: "url(assets/story-prompts/market-stars.png)" },
  { id: "giant-shoe", title: "El zapato gigante", hint: "Una huella enorme cambia la mañana.", scene: "url(assets/story-prompts/giant-shoe.png)" }
];

const COLLABORATIVE_TEMPLATES = [
  {
    id: "brief",
    title: "Breve",
    subtitle: "8 partes",
    parts: [
      ["Personaje principal", "Presenta al protagonista: quien es, que quiere y que lo hace interesante. No cuentes todavia el problema principal."],
      ["Lugar", "Describe donde ocurre la historia usando detalles que ayuden a imaginar la escena."],
      ["Situacion inicial", "Cuenta que esta pasando antes de que algo cambie."],
      ["Problema", "Haz que aparezca un conflicto claro que obligue al personaje a actuar."],
      ["Primer intento", "El personaje intenta resolver el problema, pero no lo logra por completo."],
      ["Complicacion", "Agrega una dificultad nueva. Todavia no cierres la historia."],
      ["Solucion", "Muestra la accion que permite enfrentar o resolver el conflicto."],
      ["Cierre emocional", "Cuenta que cambio, que aprendio el personaje o que sensacion queda al final."]
    ]
  },
  {
    id: "classic",
    title: "Clasico",
    subtitle: "12 partes",
    parts: [
      ["Protagonista", "Presenta al personaje principal y una cualidad que lo haga recordable."],
      ["Mundo o ambiente", "Describe el lugar y el tono de la historia."],
      ["Deseo u objetivo", "Explica que quiere conseguir el protagonista."],
      ["Situacion inicial", "Muestra la vida normal antes del cambio."],
      ["Incidente inicial", "Introduce algo que rompe la calma y empuja la historia."],
      ["Primer intento", "El protagonista prueba una solucion inicial."],
      ["Obstaculo", "Agrega una dificultad que haga mas interesante el conflicto."],
      ["Pista o ayuda", "Incluye una ayuda, pista o descubrimiento importante."],
      ["Decision", "Haz que el protagonista elija entre dos caminos."],
      ["Momento de tension", "Lleva el problema a su punto mas dificil."],
      ["Solucion", "Resuelve el conflicto con una accion clara."],
      ["Consecuencia y cierre", "Muestra que cambio y cierra la emocion del cuento."]
    ]
  },
  {
    id: "epic",
    title: "Epico",
    subtitle: "16 partes",
    parts: [
      ["Titulo provisional", "Propone una imagen, frase o idea que oriente el cuento."],
      ["Protagonista", "Presenta al personaje principal."],
      ["Mundo", "Construye el lugar donde ocurre la historia."],
      ["Deseo", "Cuenta que busca el protagonista."],
      ["Situacion inicial", "Muestra como era todo antes del problema."],
      ["Incidente", "Haz que ocurra algo que cambie la situacion."],
      ["Primer intento", "El personaje intenta avanzar."],
      ["Primer obstaculo", "Agrega una barrera o problema."],
      ["Segundo intento", "El personaje cambia de estrategia."],
      ["Complicacion mayor", "Haz que el riesgo aumente."],
      ["Revelacion", "Entrega una pista o verdad importante."],
      ["Decision dificil", "El protagonista debe elegir algo relevante."],
      ["Climax", "Escribe el momento mas intenso."],
      ["Resolucion", "Muestra como se enfrenta el conflicto."],
      ["Consecuencia", "Cuenta que ocurre despues."],
      ["Cierre emocional", "Cierra con lo aprendido, perdido o transformado."]
    ]
  }
].map(template => ({
  ...template,
  parts: template.parts.map(([title, instruction], index) => ({ id: `${template.id}-${index + 1}`, title, instruction, index }))
}));

const ALTERNATIVE_ENDING_PROMPTS = [
  { id: "caperucita", title: "Caperucita Roja", text: "Caperucita vivia cerca de un bosque y un dia recibio una canasta para llevarle comida a su abuela enferma. Su madre le pidio que no se apartara del camino, pero en medio de los arboles aparecio un lobo amable en apariencia y muy curioso. El lobo le hizo preguntas, descubrio a donde iba y corrio por un atajo hasta la casa de la abuela. Cuando Caperucita llego, encontro la puerta abierta y vio en la cama a alguien que parecia su abuela, aunque la voz, los ojos, las orejas y las manos le resultaban extrañas." },
  { id: "patito", title: "El patito feo", text: "En un corral nacio un patito distinto a los demas. Era mas grande, torpe y de colores apagados, por eso los animales se burlaban de el y lo hacian sentir que no pertenecia a ningun lugar. Cansado de las risas, se fue por caminos frios, lagunas solitarias y campos desconocidos. Paso miedo, hambre y tristeza, pero tambien aprendio a resistir. Cuando llego la primavera, se acerco a un lago donde nadaban aves hermosas y, al mirar su reflejo en el agua, descubrio que ya no era el mismo." },
  { id: "tres-cerditos", title: "Los tres cerditos", text: "Tres cerditos dejaron su hogar para construir cada uno una casa. El primero eligio paja porque queria terminar rapido; el segundo uso madera porque parecia mas firme; el tercero trabajo con ladrillos, cemento y mucha paciencia. Un lobo hambriento llego al bosque y fue casa por casa soplando con todas sus fuerzas. La casa de paja cayo enseguida y la de madera tampoco resistio. Los dos cerditos corrieron a refugiarse con su hermano, mientras el lobo rodeaba la casa de ladrillos buscando una forma de entrar." },
  { id: "cenicienta", title: "Cenicienta", text: "Cenicienta vivia con su madrastra y sus hermanastras, quienes la obligaban a limpiar, cocinar y trabajar desde la mañana hasta la noche. Cuando el palacio anuncio un gran baile, todas prepararon vestidos menos ella, que quedo en casa entre cenizas y tareas. Entonces aparecio una ayuda magica: su ropa se transformo, una calabaza se volvio carruaje y pudo asistir al baile con una sola condicion, regresar antes de medianoche. En el palacio bailo con el principe, pero al sonar las campanas salio corriendo y dejo una zapatilla en las escaleras." },
  { id: "blancanieves", title: "Blancanieves", text: "Blancanieves era una joven bondadosa que desperto los celos de una reina obsesionada con ser la mas bella. Para escapar del peligro, se interno en el bosque y encontro una pequeña casa donde vivian siete mineros. Ellos la recibieron con carino y le advirtieron que no abriera la puerta a desconocidos. La reina, disfrazada para no ser reconocida, preparo varios engaños hasta llegar con una manzana brillante y tentadora. Blancanieves, sin imaginar la trampa, tomo la fruta mientras los mineros estaban lejos trabajando." },
  { id: "gato-botas", title: "El gato con botas", text: "Un joven pobre recibio como herencia un gato y penso que no podria salir adelante con tan poco. Pero el gato era astuto: pidio unas botas, una bolsa y confianza. Cazo animales para regalarlos al rey en nombre de su amo, invento el titulo de marques y preparo situaciones para que todos creyeran que el joven era importante. Un dia llevo a su amo cerca del palacio y luego al castillo de un ogro poderoso que podia transformarse en distintas criaturas. El gato sabia que de ese encuentro dependia el futuro de su plan." },
  { id: "hansel-gretel", title: "Hansel y Gretel", text: "Hansel y Gretel eran dos hermanos que se perdieron en el bosque despues de caminar durante horas sin encontrar el camino de regreso. Tenian hambre y miedo cuando descubrieron una casa hecha de pan, dulces y azucar. La dueña los invito a entrar con una sonrisa, les dio comida y una cama, pero pronto revelo sus malas intenciones: queria retenerlos y aprovecharse de ellos. Gretel observo cada detalle de la cocina y Hansel intento ganar tiempo. Los dos comprendieron que solo podrian escapar si pensaban juntos y actuaban con valentia." },
  { id: "pinocho", title: "Pinocho", text: "Pinocho era un muñeco de madera creado por Gepetto, un carpintero solitario que deseaba tener un hijo. Aunque Pinocho podia hablar, caminar y soñar, todavia debia aprender a ser responsable. Muchas veces eligio el camino facil: falto a la escuela, escucho malos consejos y mintio, haciendo crecer su nariz. Cada error le enseñó algo, pero tambien lo alejo de Gepetto. Un dia supo que su padre habia salido a buscarlo y estaba en grave peligro, atrapado lejos de casa. Pinocho tuvo que decidir si seguir jugando o actuar con verdadero corazon." },
  { id: "bella-bestia", title: "La bella y la bestia", text: "Bella llego a un castillo encantado para salvar a su padre y acepto quedarse con una bestia temida por todos. Al principio sintio miedo por su aspecto y por la soledad del lugar, pero poco a poco descubrio que bajo la apariencia feroz habia tristeza, educacion y deseo de cambiar. La bestia le ofrecio una biblioteca inmensa, respeto y pequeños gestos de bondad. Mientras tanto, en el pueblo, algunas personas inventaban rumores y querian atacar el castillo. Bella empezo a preguntarse que era realmente la belleza y a quien debia proteger." },
  { id: "sirena", title: "La sirenita", text: "Una joven sirena vivia bajo el mar y sentia una curiosidad enorme por el mundo de la superficie. Coleccionaba objetos humanos y soñaba con caminar, bailar y conocer los barcos que veia desde lejos. Despues de salvar a un joven durante una tormenta, hizo un trato arriesgado para tener piernas, pero perdio su voz. En tierra todo era nuevo: el dolor de caminar, el silencio obligado y la dificultad de explicar quien era. El tiempo avanzaba y la sirenita debia decidir que valor tenia su deseo y que estaba dispuesta a conservar." },
  { id: "aladino", title: "Aladino", text: "Aladino era un joven humilde que vivia en una ciudad llena de mercados, callejones y secretos. Un mago lo engaño para que entrara en una cueva prohibida y recuperara una lampara antigua. Al quedar atrapado, Aladino froto la lampara y aparecio un genio capaz de cumplir deseos. Con su ayuda salio de la cueva y comenzo a imaginar una vida distinta. Pero el mago no habia desaparecido: queria la lampara para obtener poder. Aladino tuvo que aprender que los deseos pueden abrir puertas, pero tambien atraer peligros." },
  { id: "pulgarcito", title: "Pulgarcito", text: "Pulgarcito era tan pequeño que podia esconderse en un zapato, dormir en una taza y pasar desapercibido donde otros no cabian. Su familia atravesaba tiempos dificiles y, aunque muchos dudaban de el por su tamaño, Pulgarcito tenia una inteligencia rapida y una memoria excelente para los caminos. Cuando el y sus hermanos quedaron lejos de casa, uso migas, piedras y astucia para orientarse. En el viaje aparecieron peligros enormes para alguien tan pequeño: sombras, animales, gigantes y decisiones que exigian pensar antes de correr." },
  { id: "liebre-tortuga", title: "La liebre y la tortuga", text: "La liebre era veloz y presumida; la tortuga era lenta, constante y tranquila. Cansada de las burlas, la tortuga acepto competir en una carrera. Al comenzar, la liebre avanzo tan rapido que pronto dejo a su rival muy atras. Segura de su victoria, decidio descansar bajo un arbol y se quedo dormida. Mientras tanto, la tortuga siguio paso a paso, sin mirar demasiado lejos ni rendirse por la distancia. Cuando la liebre desperto, vio que la meta ya no parecia tan segura como antes." },
  { id: "flautista", title: "El flautista", text: "Un pueblo estaba lleno de problemas porque una plaga habia invadido casas, graneros y calles. Nadie sabia como resolverlo hasta que llego un flautista con una melodia capaz de guiar a todos los animales fuera del lugar. Las autoridades prometieron pagarle si cumplia su tarea, y el musico lo hizo: camino tocando y libero al pueblo. Pero cuando regreso por su recompensa, algunos vecinos dijeron que habia sido muy facil y no quisieron cumplir la promesa. El flautista guardo silencio, miro su instrumento y penso en una nueva cancion." },
  { id: "ricitos", title: "Ricitos de Oro", text: "Ricitos de Oro caminaba por el bosque cuando encontro una casa vacia. Entro sin pedir permiso y vio tres platos de sopa, tres sillas y tres camas. Probo cada cosa hasta elegir la que le parecia perfecta: ni muy caliente ni muy fria, ni muy dura ni muy blanda. Sin darse cuenta, dejo desorden, una silla rota y señales de su visita. Luego se quedo dormida en la cama pequeña. Al rato regresaron los tres osos que vivian alli y comenzaron a notar que alguien habia usado sus cosas." },
  { id: "soldadito", title: "El soldadito de plomo", text: "Un soldadito de plomo tenia una sola pierna, pero se mantenia firme como los demas. En la habitacion vio a una bailarina de papel que tambien parecia apoyarse en una sola pierna, y sintio una admiracion silenciosa por ella. Un accidente lo alejo de la casa: cayo por una ventana, viajo por la calle, navego en un barquito de papel y enfrento agua, oscuridad y miedo. A pesar de todo, penso en regresar y demostrar que la valentia no siempre hace ruido." },
  { id: "sastrecillo", title: "El sastrecillo valiente", text: "Un sastrecillo humilde logro una pequeña hazaña y la anuncio con una frase tan exagerada que todos creyeron que era un heroe invencible. La noticia llego a un reino con problemas dificiles, y pronto le pidieron enfrentar gigantes, bestias y pruebas que parecian imposibles. El sastrecillo no tenia fuerza extraordinaria, pero si ingenio, rapidez para observar y capacidad para usar las palabras a su favor. Cada desafio lo acerco al palacio y a una decision: seguir aparentando valentia o demostrar una valentia distinta." },
  { id: "princesa-guisante", title: "La princesa y el guisante", text: "Una noche de tormenta, una joven llego empapada a un castillo y dijo ser una princesa perdida. La familia real queria saber si decia la verdad, asi que preparo una prueba secreta: colocaron un pequeño guisante bajo una enorme pila de colchones y mantas. La joven durmio alli mientras afuera seguia lloviendo. Al amanecer, todos esperaban su reaccion. Si habia sentido algo tan diminuto bajo tantas capas, quizas demostraria una sensibilidad especial; si no, tal vez la prueba diria otra cosa." },
  { id: "nabo", title: "El nabo gigante", text: "Un campesino planto semillas con mucho cuidado y, con el paso de los dias, una de ellas se convirtio en un nabo gigantesco. Cuando intento sacarlo de la tierra, descubrio que era demasiado grande para el solo. Llamo a su esposa, luego a otros familiares, despues a vecinos y finalmente hasta a los mas pequeños de la casa. Todos se tomaron de la cintura y tiraron juntos una y otra vez. El nabo crujia, la tierra se movia, pero aun faltaba un ultimo esfuerzo para lograrlo." },
  { id: "ruiseñor", title: "El ruiseñor", text: "Un emperador vivia rodeado de lujos, pero nada emocionaba tanto a quienes visitaban su reino como el canto de un ruiseñor verdadero que habitaba cerca del palacio. Cuando el emperador lo escucho, quedo maravillado. Tiempo despues recibio un pajaro mecanico cubierto de joyas, capaz de repetir una melodia perfecta. Todos admiraron el brillo del juguete y olvidaron al ruiseñor vivo. Pero la maquina se daño, el canto desaparecio y el emperador enfermo en una habitacion silenciosa, recordando la musica que habia despreciado." }
];

const CLASSIC_STORY_ENDINGS = {
  caperucita: "Al descubrir el engaño, Caperucita pidio ayuda y el lobo fue detenido antes de hacer mas daño. La abuela quedo a salvo, Caperucita entendio por que era importante caminar con cuidado y el bosque volvio a ser un lugar de respeto, no de miedo.",
  patito: "Las aves del lago lo recibieron como uno de los suyos: no era un patito feo, sino un cisne. Por primera vez se sintio tranquilo con su reflejo y comprendio que crecer tambien puede revelar lo que otros no supieron ver.",
  "tres-cerditos": "El lobo intento entrar por la chimenea, pero los cerditos estaban preparados y lograron espantarlo. Desde entonces vivieron juntos en la casa de ladrillos y aprendieron que el trabajo paciente puede proteger a todos.",
  cenicienta: "El principe busco por todo el reino a la joven de la zapatilla. Cuando llego a la casa de Cenicienta, el zapato le quedo perfecto. Ella pudo dejar atras los malos tratos y comenzar una vida donde su bondad fuera reconocida.",
  blancanieves: "Los mineros encontraron a Blancanieves y cuidaron de ella hasta que el hechizo se rompio. La reina perdio su poder sobre los demas y Blancanieves desperto rodeada de quienes la querian de verdad.",
  "gato-botas": "El gato logro engañar al ogro para que se transformara en un animal pequeño y lo vencio con astucia. Asi el joven heredo el castillo, fue reconocido por el rey y nunca olvido que su suerte habia empezado con un gato muy inteligente.",
  "hansel-gretel": "Gretel uso su ingenio para liberar a Hansel y ambos escaparon de la casa de dulces. Encontraron el camino de regreso y llevaron consigo la certeza de que, unidos, podian enfrentar incluso los bosques mas oscuros.",
  pinocho: "Pinocho arriesgo todo para salvar a Gepetto y demostro que habia aprendido a decir la verdad y cuidar a quien amaba. Por su valentia, dejo de ser solo madera y desperto como un niño de verdad.",
  "bella-bestia": "Bella eligio mirar mas alla de la apariencia y regreso al castillo cuando comprendio sus sentimientos. La bestia, al sentirse amada y perdonada, rompio el encanto y recupero su forma humana, pero conservando la humildad aprendida.",
  sirena: "La sirenita acepto las consecuencias de su eleccion y descubrio que amar tambien podia significar dejar libre a otro. En muchas versiones, su bondad la transforma y le abre un nuevo destino mas alla del mar.",
  aladino: "Aladino recupero la lampara, enfrento al mago y uso sus deseos con mas sabiduria. Libero al genio cuando pudo hacerlo y entendio que la verdadera riqueza estaba en actuar con nobleza.",
  pulgarcito: "Pulgarcito uso su astucia para burlar a los gigantes y guiar a sus hermanos de vuelta. Aunque era pequeño, todos comprendieron que su inteligencia podia abrir caminos que la fuerza no encontraba.",
  "liebre-tortuga": "La tortuga cruzo la meta antes que la liebre, que desperto demasiado tarde. La carrera enseñó que la constancia, la humildad y no abandonar pueden vencer a la rapidez sin esfuerzo.",
  flautista: "El flautista toco otra melodia y el pueblo comprendio demasiado tarde el valor de cumplir la palabra dada. La historia quedo como advertencia: las promesas tambien son una responsabilidad.",
  ricitos: "Ricitos desperto al ver a los tres osos y salio corriendo, avergonzada por haber entrado sin permiso. Desde ese dia aprendio que la curiosidad no justifica invadir la casa ni las cosas de otros.",
  soldadito: "El soldadito regreso cerca de la bailarina, pero una corriente de acontecimientos los llevo al fuego. Al final quedaron unidos en una pequeña forma de plomo y papel, como recuerdo de una valentia silenciosa.",
  sastrecillo: "El sastrecillo supero cada prueba con inteligencia y no con fuerza. El reino reconocio su valor, y el joven demostro que una mente despierta puede ser mas poderosa que un brazo gigante.",
  "princesa-guisante": "La joven conto que no habia podido dormir por una molestia bajo los colchones. La familia real creyo que solo una verdadera princesa tendria tal sensibilidad y la recibio en el castillo.",
  nabo: "Con un ultimo tiron, todos juntos arrancaron el nabo gigante. Nadie pudo decir que lo habia logrado solo, porque la cosecha fue fruto de la colaboracion de grandes y pequeños.",
  ruiseñor: "El ruiseñor verdadero regreso y canto junto a la ventana del emperador enfermo. Su musica le devolvio la fuerza, y el emperador aprendio que lo vivo y sincero vale mas que cualquier mecanismo brillante."
};
boot();

async function boot() {
  setAppLoader({
    title: "Abriendo las puertas del Club",
    text: "Las nubes preparan cuentos, cursos y pergaminos...",
    progress: 22
  });
  await loadModularResources();
  setAppLoader({
    title: "Ordenando la biblioteca",
    text: "Buscando historias publicadas y objetos mágicos...",
    progress: 46
  });
  renderPlatformGamesCatalog();
  bindEvents();
  updateStoryWordCount();
  setupStudentProfileOrder();
  window.setTimeout(startDisplayTextRepairObserver, 0);
  const spellCheckBtn = document.getElementById("spellCheckBtn");
  if (spellCheckBtn) spellCheckBtn.textContent = "\u{1F50D} Revisar ortograf\u00EDa";
  await initFirebase();
  setAppLoader({
    title: "Conectando con el Club",
    text: "Revisando si ya hay una sesión abierta...",
    progress: 64
  });
  
  if (typeof initTheme === 'function') initTheme();
  
  // Verificar sesión existente en sessionStorage (se borra al cerrar el navegador)
  const restoredSession = await restoreAuthenticatedSession();
  if (!restoredSession) {
    showLoginDialog();
  }
  
  await loadStories();
  listenForStories();
  startPresence();
  showView(location.hash.replace("#", "") || "crear");
  hideAppLoader(restoredSession
    ? { title: "Aventura lista", text: "Tus cuentos ya están preparados.", delay: 360 }
    : { title: "Elige tu perfil", text: "Ingresa para continuar tu historia.", delay: 420 });
}

async function loadModularResources() {
  try {
    const [
      constants,
      permissions,
      auth,
      firebaseModule,
      gamesUi,
      stateModule,
      storyService,
      storyUi,
      storyValidation,
      storyQueries,
      userQueries,
      courseQueries,
      statsQueries,
      feedbackService,
      pergaminsService,
      rewardsService,
      titlesService,
      auditService
    ] = await Promise.all([
      import("./src/shared/constants.js?v=stage1-base"),
      import("./src/auth/permissions.js?v=stage1-base"),
      import("./src/auth/auth.service.js?v=stage2-services"),
      import("./src/shared/firebase.js?v=stage4-economy"),
      import("./src/games/games.ui.js?v=stage1-base"),
      import("./src/app/state.js?v=stage2-services"),
      import("./src/stories/story.service.js?v=stage2-services"),
      import("./src/stories/story.ui.js?v=stage2-services"),
      import("./src/stories/story.validation.js?v=stage2-services"),
      import("./src/stories/story.queries.js?v=public-library-1"),
      import("./src/users/user.queries.js?v=stage3c-queries"),
      import("./src/courses/course.queries.js?v=stage3c-queries"),
      import("./src/gamification/stats.queries.js?v=stage3c-queries"),
      import("./src/teacher/feedback.service.js?v=stage2-services"),
      import("./src/gamification/pergamins.service.js?v=stage4-economy"),
      import("./src/gamification/rewards.service.js?v=stage4-economy"),
      import("./src/gamification/titles.service.js?v=stage4-economy"),
      import("./src/admin/audit.service.js?v=stage2-services")
    ]);
    modularResources.constants = constants;
    modularResources.permissions = permissions;
    modularResources.auth = auth;
    modularResources.firebase = firebaseModule;
    modularResources.games = gamesUi;
    modularResources.state = stateModule;
    modularResources.storyService = storyService;
    modularResources.storyUi = storyUi;
    modularResources.storyValidation = storyValidation;
    modularResources.storyQueries = storyQueries;
    modularResources.userQueries = userQueries;
    modularResources.courseQueries = courseQueries;
    modularResources.statsQueries = statsQueries;
    modularResources.feedbackService = feedbackService;
    modularResources.pergaminsService = pergaminsService;
    modularResources.rewardsService = rewardsService;
    modularResources.titlesService = titlesService;
    modularResources.auditService = auditService;
    modularResources.state.initSharedState?.(state);
    window.StoryClubModules = {
      ...(window.StoryClubModules || {}),
      constants,
      permissions,
      auth,
      firebase: firebaseModule,
      games: {
        ...(window.StoryClubModules?.games || {}),
        renderGamesCatalog: gamesUi.renderGamesCatalog
      },
      state: stateModule,
      storyService,
      storyUi,
      storyValidation,
      feedbackService,
      pergaminsService,
      auditService
    };
  } catch (error) {
    console.warn("No se pudieron cargar los módulos base. La app continuará con los recursos clásicos.", error);
  }
}

function renderPlatformGamesCatalog() {
  const container = document.querySelector(".platform-games-list");
  if (!container || !modularResources.games?.renderGamesCatalog) return;
  const games = modularResources.games.renderGamesCatalog(container);
  const summary = document.getElementById("gamesCatalogSummary");
  if (summary) {
    summary.textContent = `Elige entre ${games.length} juegos y practica lectura, escritura y ortografía.`;
  }
}

function setupStudentProfileOrder() {
  const view = document.getElementById("miscuentos");
  const profile = document.getElementById("studentAchievementProfile");
  const stories = document.querySelector("#miscuentos .stories-section");
  const collection = document.getElementById("studentProfessionalCollection");
  const titles = document.getElementById("studentTitlesShowcase");
  if (view && profile && stories && collection && titles) {
    view.prepend(profile);
    profile.insertAdjacentElement("afterend", stories);
    stories.insertAdjacentElement("afterend", collection);
    collection.insertAdjacentElement("afterend", titles);
  }
}

function bindEvents() {
  bindMascotEvents();
  bindNotificationEvents();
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
  els.gamesTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("juegos");
  });
  document.querySelectorAll(".platform-game-item").forEach(card => {
    const launcher = card.matches("[data-game-src]") ? card : card.querySelector("[data-game-src]");
    if (!launcher) return;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.addEventListener("click", () => openPlatformGame(launcher));
    card.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openPlatformGame(launcher);
    });
  });
  document.querySelectorAll("[data-mobile-tool]").forEach(button => {
    button.addEventListener("click", () => {
      const tool = button.dataset.mobileTool;
      if (tool === "oracle") document.getElementById("openOracleBtn")?.click();
      if (tool === "forge") document.getElementById("openForgeBtn")?.click();
      if (tool === "games") showView("juegos");
    });
  });
  els.closePlatformGameBtn?.addEventListener("click", closePlatformGame);
  els.platformGameDialog?.addEventListener("close", () => {
    if (els.platformGameFrame) els.platformGameFrame.src = "about:blank";
    document.body.classList.remove("tool-modal-open");
  });
  els.storeTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("tienda");
  });
  els.miNivelTab?.addEventListener("click", event => {
    event.preventDefault();
    showView("mi-nivel");
  });
  document.getElementById("miNivelFrame")?.addEventListener("load", () => {
    postCurrentMiNivelToMap();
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
    setTimeout(() => document.getElementById("writingModeSelector")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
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
      const story = getSelectedDialogStory();
      if (story && hasStaffPermissions()) openRevisionWorkspaceDialog(story.id);
      else if (story) openParagraphCommentDialog(story);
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
  els.storyBody.addEventListener("input", updateStoryWordCount);
  els.storyTitle.addEventListener("focus", startMascotWritingSequence);
  els.storyBody.addEventListener("focus", startMascotWritingSequence);
  els.storyBody.addEventListener("input", handleMascotWritingInput);
  els.storyTitle.addEventListener("input", handleMascotWritingInput);
  els.storyBody.addEventListener("blur", scheduleMascotWritingPause);
  els.storyTitle.addEventListener("blur", scheduleMascotWritingPause);
  els.storyForm.addEventListener("submit", saveStory);
  bindWritingModeSelector();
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
  document.getElementById("readCompleteClassicBtn")?.addEventListener("click", openCompleteClassicStory);
  els.closeCompleteClassicBtn?.addEventListener("click", () => els.completeClassicDialog?.close());
  els.closeStoryInfoBtn?.addEventListener("click", () => els.storyInfoDialog.close());
  els.closeFeedbackBtn?.addEventListener("click", () => els.feedbackDialog?.close());
  els.cancelFeedbackBtn?.addEventListener("click", () => els.feedbackDialog?.close());
  els.feedbackForm?.addEventListener("submit", handleFeedbackSubmit);
  els.closeStorePreviewBtn?.addEventListener("click", () => els.storePreviewDialog?.close());
  els.dialogCommentForm.addEventListener("submit", event => {
    event.preventDefault();
    const story = getSelectedDialogStory();
    if (story) addComment(story, els.dialogCommentInput.value);
  });
  els.closeParagraphCommentBtn?.addEventListener("click", () => els.paragraphCommentDialog?.close());
  els.cancelParagraphCommentBtn?.addEventListener("click", () => els.paragraphCommentDialog?.close());
  els.paragraphCommentForm?.addEventListener("submit", handleParagraphCommentSubmit);
  els.closeRevisionWorkspaceBtn?.addEventListener("click", () => els.revisionWorkspaceDialog?.close());
  els.revisionDocumentText?.addEventListener("mouseup", captureRevisionSelection);
  els.revisionDocumentText?.addEventListener("keyup", captureRevisionSelection);
  els.revisionAnnotationForm?.addEventListener("submit", handleRevisionAnnotationSubmit);
  els.refreshBtn.addEventListener("click", loadStories);
  [els.storyCourseFilter, els.storyStudentFilter, els.storyStatusFilter, els.pendingOnlyFilter, els.storySortFilter]
    .filter(Boolean)
    .forEach(control => control.addEventListener("input", renderStories));
  [els.filterOracle, els.filterCourse, els.filterDateFrom, els.filterDateTo, els.filterKeyword]
    .filter(Boolean)
    .forEach(control => {
      control.addEventListener("input", renderStories);
      control.addEventListener("change", renderStories);
    });
  els.applyFiltersBtn?.addEventListener("click", renderStories);
  els.clearFiltersBtn?.addEventListener("click", () => {
    window.setTimeout(renderStories, 0);
  });
  els.courseChatForm?.addEventListener("submit", sendCourseChatMessage);
  els.courseChatCourseSelect?.addEventListener("change", () => {
    state.activeChatCourse = els.courseChatCourseSelect.value;
    listenForCourseChat();
  });
  els.courseChatToggleBtn?.addEventListener("click", () => {
    els.courseChatCard.hidden = !els.courseChatCard.hidden;
    if (!els.courseChatCard.hidden) {
      els.courseChatInput?.focus();
      els.courseChatToggleBtn.classList.remove("has-unread");
    }
  });
  els.courseChatCloseBtn?.addEventListener("click", () => {
    els.courseChatCard.hidden = true;
  });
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
  document.querySelectorAll("[data-mode-action='forge']").forEach(button => {
    button.addEventListener("click", () => document.getElementById("openForgeBtn")?.click());
  });
  document.querySelectorAll("[data-mode-action='import-course'], [data-mode-action='import-students']").forEach(button => {
    button.addEventListener("click", openStudentImportPanel);
  });
  setupDashboardCards();
  setupAdminPageMounts();
  
  // Eventos de Panel Docente (Excel)
  els.excelFile.addEventListener("change", handleExcelFileChange);
  els.uploadExcelForm.addEventListener("submit", handleExcelUploadSubmit);
  els.filterColegio?.addEventListener("change", renderStudentsTable);
  els.filterNivel.addEventListener("change", renderStudentsTable);
  els.filterLetra.addEventListener("change", renderStudentsTable);
  els.studentSearchInput?.addEventListener("input", renderStudentsTable);
  els.studentStatusFilter?.addEventListener("change", renderStudentsTable);
  els.studentSortSelect?.addEventListener("change", renderStudentsTable);
  els.cursoColegio?.addEventListener("change", handleCourseSelectionChange);
  els.cursoNivel.addEventListener("change", handleCourseSelectionChange);
  els.cursoLetra.addEventListener("change", handleCourseSelectionChange);
  els.deleteCourseSelect?.addEventListener("change", () => {
    const course = els.deleteCourseSelect.value;
    if (!course) return;
    const identity = getCourseIdentity(course);
    if (els.filterColegio) els.filterColegio.value = identity.schoolCode || "Todos";
    if (els.filterNivel) els.filterNivel.value = identity.level || "Todos";
    if (els.filterLetra) els.filterLetra.value = identity.letter || "Todas";
    renderStudentsTable();
    updateCourseSummary();
  });
  
  // Eventos para mostrar/ocultar contraseña
  document.querySelectorAll('.toggle-password-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const input = this.previousElementSibling;
      if (input.type === 'password') {
        input.type = 'text';
        this.textContent = '🙈';
      } else {
        input.type = 'password';
        this.textContent = '👁️';
      }
    });
  });

  window.addEventListener("hashchange", () => showView(location.hash.replace("#", "") || "crear"));
}

function showView(view) {
  const route = resolveRoute(view);
  const target = route.view;
  const shouldScrollToEditor = route.scrollToEditor;
  const routeChanged = route.route !== state.currentRoute || target !== state.currentView;
  const wasMiNivel = state.currentView === "mi-nivel";
  const enteringMiNivel = target === "mi-nivel" && !wasMiNivel;
  const showingLoader = els.appLoader?.classList.contains("is-active");
  const previousMascotContext = getMascotSpeechContextKey();
  if (enteringMiNivel) {
    setAppLoader({
      title: "Abriendo tu mapa literario",
      text: "Las nubes revelan tu nivel, mundo y próxima meta...",
      progress: 68
    });
  } else if (routeChanged && (state.name || state.email || state.rut) && !showingLoader) {
    setAppLoader({
      title: "Cambiando de sala",
      text: "Las nubes preparan la siguiente aventura...",
      progress: 74
    });
    hideAppLoader({
      title: "Sala lista",
      text: "Ya puedes continuar.",
      delay: 80,
      minVisible: APP_ROUTE_LOADER_MIN_VISIBLE_MS
    });
  }
  state.currentView = target;
  state.currentRoute = route.route;
  state.currentRouteScrollToEditor = shouldScrollToEditor;
  
  els.createView.hidden = target !== "crear";
  els.feedView.hidden = target !== "guardados";
  if (els.gamesView) els.gamesView.hidden = target !== "juegos";
  els.myCuentosView.hidden = target !== "miscuentos";
  if (els.storeView) els.storeView.hidden = target !== "tienda";
  els.docenteView.hidden = target !== "docente";
  if (els.miNivelView) els.miNivelView.hidden = target !== "mi-nivel";
  els.createView.classList.toggle("is-writing-view", target === "crear" && shouldScrollToEditor);
  els.createView.classList.toggle("choosing-writing-mode", target === "crear" && route.route === "escritura");
  document.body.classList.toggle("viewing-mi-nivel", target === "mi-nivel");
  
  let activeView;
  if (target === "crear") activeView = els.createView;
  else if (target === "guardados") activeView = els.feedView;
  else if (target === "juegos") activeView = els.gamesView;
  else if (target === "miscuentos") activeView = els.myCuentosView;
  else if (target === "tienda") activeView = els.storeView;
  else if (target === "mi-nivel") activeView = els.miNivelView;
  else activeView = els.docenteView;
  
  restartAnimation(activeView, "view-entering");
  els.createTab.classList.toggle("active", (target === "crear" && !shouldScrollToEditor) || (hasStaffPermissions() && route.route === "docente"));
  els.writingTab?.classList.toggle("active", target === "crear" && shouldScrollToEditor);
  els.savedTab.classList.toggle("active", target === "guardados");
  els.gamesTab?.classList.toggle("active", target === "juegos");
  els.myCuentosTab.classList.toggle("active", target === "miscuentos");
  els.storeTab?.classList.toggle("active", target === "tienda");
  els.docenteTab.classList.toggle("active", target === "docente");
  els.miNivelTab?.classList.toggle("active", target === "mi-nivel");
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
  keepActiveNavigationVisible();
  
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
  if (target === "mi-nivel") {
    renderMiNivel();
    if (enteringMiNivel) {
      window.setTimeout(() => {
        hideAppLoader({
          title: "Mapa listo",
          text: "Tu camino de escritor está preparado.",
          delay: 180
        });
      }, 520);
    }
  }
  renderCourseChat();
  window.requestAnimationFrame(() => {
    if (target !== "mi-nivel" && els.storyMascot && !els.storyMascot.hidden) snapMascotToSafeSide();
    if (previousMascotContext !== getMascotSpeechContextKey()) announceMascotContextPhrase();
  });
}

function keepActiveNavigationVisible() {
  if (!window.matchMedia("(max-width: 760px)").matches) return;
  const navigation = document.getElementById("mainNav");
  const activeTab = navigation?.querySelector(".tab-link.active");
  if (!navigation || !activeTab) return;
  window.requestAnimationFrame(() => {
    const left = activeTab.offsetLeft - (navigation.clientWidth - activeTab.offsetWidth) / 2;
    navigation.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  });
}

function openPlatformGame(button) {
  if (!els.platformGameDialog || !els.platformGameFrame) return;
  const fileName = button.dataset.gameSrc;
  if (!fileName) return;
  els.platformGameDialogTitle.textContent = button.dataset.gameTitle || "Juego";
  els.platformGameFrame.src = `./juegos/${encodeURIComponent(fileName)}`;
  document.body.classList.add("tool-modal-open");
  els.platformGameDialog.showModal();
}

function closePlatformGame() {
  if (!els.platformGameDialog?.open) return;
  els.platformGameDialog.close();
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
  populateDeleteCourseSelect();
  populateLibraryCourseFilter();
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
  if (route === "configuracion") populateDeleteCourseSelect();
  if (route === "desafios") renderChallengesAdmin();
  if (route === "equipo") loadStaffCollaborators();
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
  if (modularResources.auth?.normalizeRole) {
    return modularResources.auth.normalizeRole(role);
  }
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

function getCurrentQueryUser() {
  return {
    role: getCanonicalRole(),
    name: state.name || "",
    rut: state.rut || "",
    email: state.email || "",
    course: state.course || "",
    courseId: state.course || "",
    assignedCourses: normalizeAssignedCourses(state.assignedCourses || [])
  };
}

function dedupeRecordsById(records = []) {
  const seen = new Set();
  return records.filter(record => {
    const id = record?.id || record?.email || record?.rut || JSON.stringify(record);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

async function getDocsFromQueryTargets(firestore, targets = [], normalizer = (doc) => ({ id: doc.id, ...doc.data() })) {
  const docs = [];
  for (const target of targets.filter(Boolean)) {
    if (target.type === "document" || target.path?.split("/").length % 2 === 0) {
      const snap = await firestore.getDoc(target);
      if (snap.exists()) docs.push(normalizer(snap));
      continue;
    }
    const snapshot = await firestore.getDocs(target);
    snapshot.forEach(doc => docs.push(normalizer(doc)));
  }
  return dedupeRecordsById(docs);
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
    "student/games": "juegos",
    "teacher/dashboard": "docente",
    "teacher/writing": "escritura",
    "teacher/library": "guardados",
    "teacher/review": "revision",
    "teacher/students": "estudiantes",
    "teacher/games": "juegos",
    "teacher/history": "historial",
    "admin/dashboard": "docente",
    "admin/courses": "cursos",
    "admin/students": "estudiantes",
    "admin/stories": "cuentos",
    "admin/store": "tienda",
    "admin/games": "juegos",
    "admin/challenges": "desafios",
    "admin/import": "importar",
    "admin/team": "equipo",
    "admin/history": "historial",
    "admin/audit": "historial",
    "admin/settings": "configuracion"
  };
  const view = routeMap[requested] || requested;
  const staffRoutes = ["docente", "revision", "estudiantes", "historial", "importar", "cursos", "cuentos", "desafios", "equipo", "configuracion"];
  const studentRoutes = ["crear", "escritura", "guardados", "miscuentos", "tienda", "juegos", "mi-nivel"];

  if (view === "juegos") {
    return { route: "juegos", view: "juegos", scrollToEditor: false, focusSelector: "#juegos" };
  }
  if (!state.name) {
    return { route: "crear", view: "crear", scrollToEditor: false };
  }
  if (staffRoutes.includes(view) && !hasStaffPermissions()) {
    return { route: "crear", view: "crear", scrollToEditor: false };
  }
  if (hasAdminPermissions() && view === "revision") {
    return { route: "cuentos", view: "guardados", scrollToEditor: false };
  }
  if (hasAdminPermissions() && view === "crear") {
    return { route: "docente", view: "docente", scrollToEditor: false };
  }
  if (hasStaffPermissions() && !hasAdminPermissions() && view === "miscuentos") {
    return { route: "docente", view: "docente", scrollToEditor: false };
  }
  if (view !== "juegos" && !staffRoutes.includes(view) && !studentRoutes.includes(view)) {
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
  if (view === "mi-nivel") return { route: "mi-nivel", view: "mi-nivel", scrollToEditor: false, focusSelector: "#mi-nivel" };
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
  document.querySelectorAll(".teacher-mode-header").forEach(element => {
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
  renderNotifications();
}

function updateNavigationForRole() {
  const isStaff = hasStaffPermissions();
  const isAdmin = hasAdminPermissions();
  els.createTab.hidden = false;
  els.writingTab.hidden = false;
  els.savedTab.hidden = false;
  if (els.gamesTab) {
    els.gamesTab.hidden = false;
    els.gamesTab.querySelector("span").textContent = "Juegos";
  }
  if (isStaff) {
    els.createTab.querySelector("span").textContent = isAdmin ? "Panel Admin" : "Panel Docente";
    els.createTab.href = "#docente";
    els.writingTab.querySelector("span").textContent = "Taller de escritura";
    els.savedTab.querySelector("span").textContent = isAdmin ? "Cuentos" : "Biblioteca";
    els.docenteTab.hidden = true;
    if (els.miNivelTab) els.miNivelTab.hidden = true;
    els.myCuentosTab.hidden = false;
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
    if (els.miNivelTab) els.miNivelTab.hidden = !state.name;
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
    els.editorTitle.textContent = isStaff ? "Mesa de escritura pedagógica" : "Mi mesa de escritura";
  }
  if (els.studentWritingGuide) {
    els.studentWritingGuide.hidden = isStaff;
  }
  if (els.storiesEyebrow) {
    els.storiesEyebrow.textContent = isAdmin ? "Administración de cuentos publicados" : (isStaff ? "Biblioteca escolar con herramientas docentes" : "Biblioteca de cuentos del curso");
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


function getCurrentWritingModeConfig() {
  return WRITING_MODES[currentWritingMode] || WRITING_MODES.free;
}

function snapshotCurrentWritingModeDraft() {
  if (!WRITING_MODES[currentWritingMode]) return;
  writingModeDrafts[currentWritingMode] = {
    title: els.storyTitle?.value || "",
    body: els.storyBody?.value || "",
    selectedImagePromptId,
    selectedEndingPromptId,
    selectedRewriteStoryId,
    selectedRewriteAction,
    selectedCollaborativeTemplateId,
    selectedCollaborativeStoryId,
    oracleResults: typeof currentOracleResults !== "undefined" && Array.isArray(currentOracleResults) ? currentOracleResults.map(item => ({ ...item })) : [],
    oracleQuestion: typeof currentOracleQuestion !== "undefined" ? currentOracleQuestion : "",
    characterForges: typeof currentCharacterForges !== "undefined" && Array.isArray(currentCharacterForges) ? currentCharacterForges.map(item => ({ ...item })) : []
  };
}

function applyWritingModeDraft(mode = currentWritingMode) {
  const draft = writingModeDrafts[mode] || {};
  if (els.storyTitle) els.storyTitle.value = draft.title || "";
  if (els.storyBody) els.storyBody.value = draft.body || "";
  selectedImagePromptId = draft.selectedImagePromptId || "";
  selectedEndingPromptId = draft.selectedEndingPromptId || "";
  selectedRewriteStoryId = draft.selectedRewriteStoryId || "";
  selectedRewriteAction = draft.selectedRewriteAction || "new-version";
  selectedCollaborativeTemplateId = draft.selectedCollaborativeTemplateId || selectedCollaborativeTemplateId || "classic";
  selectedCollaborativeStoryId = draft.selectedCollaborativeStoryId || "";
  if (typeof currentOracleResults !== "undefined") {
    currentOracleResults = Array.isArray(draft.oracleResults) ? draft.oracleResults.map(item => ({ ...item })) : [];
    if (inspirationToolsReady) renderOracleResults();
  }
  if (typeof currentOracleQuestion !== "undefined") {
    currentOracleQuestion = draft.oracleQuestion || "";
    if (inspirationToolsReady) renderOracleQuestion();
  }
  if (typeof currentCharacterForges !== "undefined") {
    currentCharacterForges = Array.isArray(draft.characterForges) ? draft.characterForges.map(item => ({ ...item })) : [];
    if (inspirationToolsReady) renderCharacterForge();
  }
  syncWritingModeSelectionUi();
  updateStoryWordCount();
  updateEditorDangerState();
}

function syncWritingModeSelectionUi() {
  selectImagePrompt(selectedImagePromptId, { preserveText: true, scroll: false });
  selectEndingPrompt(selectedEndingPromptId, { preserveText: true, scroll: false });
  selectRewriteStory(selectedRewriteStoryId, { preserveText: true, scroll: false });
  if (!selectedImagePromptId) {
    document.querySelectorAll("[data-image-prompt]").forEach(button => button.setAttribute("aria-pressed", "false"));
  }
  if (!selectedEndingPromptId) {
    document.querySelectorAll("[data-ending-rail-prompt]").forEach(button => button.setAttribute("aria-pressed", "false"));
    document.getElementById("lockedEndingStory")?.setAttribute("hidden", "");
  }
  if (!selectedRewriteStoryId) {
    document.querySelectorAll("[data-rewrite-story]").forEach(button => button.setAttribute("aria-pressed", "false"));
    document.getElementById("lockedRewriteStory")?.setAttribute("hidden", "");
  }
  if (currentWritingMode === "collaborative") {
    renderCollaborativeWorkspace();
  }
}

function setWritingMode(mode = "free", options = {}) {
  const { snapshotCurrent = true, restoreDraft = true } = options;
  const nextMode = WRITING_MODES[mode] ? mode : "free";
  if (snapshotCurrent && nextMode !== currentWritingMode) snapshotCurrentWritingModeDraft();
  currentWritingMode = nextMode;
  const config = getCurrentWritingModeConfig();
  document.querySelectorAll("[data-writing-mode]").forEach(button => {
    const active = button.dataset.writingMode === currentWritingMode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
  document.getElementById("openOracleBtn")?.classList.toggle("tool-suggested", currentWritingMode === "oracle");
  document.getElementById("openForgeBtn")?.classList.toggle("tool-suggested", currentWritingMode === "forge");
  const description = document.getElementById("writingModeDescription");
  if (description) description.textContent = config.description;
  if (els.storyBody) els.storyBody.placeholder = config.placeholder;
  if (els.studentWritingGuide) {
    const title = els.studentWritingGuide.querySelector("h3");
    const list = els.studentWritingGuide.querySelector("ul");
    if (title) title.textContent = config.guideTitle;
    if (list) {
      list.innerHTML = config.questions.map(question => `<li>${escapeDisplayText(question)}</li>`).join("");
    }
  }
  renderWritingModeWorkspace();
  if (restoreDraft) applyWritingModeDraft(currentWritingMode);
  resetMascotPhraseQueue();
}

function openWritingEditorForMode(mode = "free") {
  setWritingMode(mode);
  els.createView?.classList.remove("choosing-writing-mode");
  document.getElementById("editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  window.setTimeout(() => els.storyTitle?.focus(), 220);
  announceMascotContextPhrase(5200);
}

function bindWritingModeSelector() {
  document.querySelectorAll("[data-writing-mode]").forEach(button => {
    button.addEventListener("click", () => {
      setWritingMode(button.dataset.writingMode || "free");
    });
  });
  document.querySelectorAll("[data-mode-tool]").forEach(button => {
    button.addEventListener("click", () => {
      const tool = button.dataset.modeTool;
      if (tool === "oracle") document.getElementById("openOracleBtn")?.click();
      if (tool === "forge") document.getElementById("openForgeBtn")?.click();
    });
  });
  document.getElementById("acceptWritingModeBtn")?.addEventListener("click", () => {
    openWritingEditorForMode(currentWritingMode);
  });
  document.getElementById("backWritingModeBtn")?.addEventListener("click", returnToWritingModeSelector);
  setWritingMode(currentWritingMode);
}

function returnToWritingModeSelector() {
  els.createView?.classList.add("choosing-writing-mode");
  document.getElementById("writingModeSelector")?.scrollIntoView({ behavior: "smooth", block: "start" });
  resetMascotPhraseQueue();
  announceMascotContextPhrase(5200);
}

function renderWritingModeWorkspace() {
  const workspace = document.getElementById("writingModeWorkspace");
  const editor = document.getElementById("editor");
  if (!workspace) return;
  workspace.hidden = currentWritingMode === "free";
  document.querySelectorAll("[data-mode-panel]").forEach(panel => {
    panel.hidden = panel.dataset.modePanel !== currentWritingMode;
  });
  if (editor) {
    editor.classList.remove("mode-free", "mode-oracle", "mode-forge", "mode-image", "mode-ending", "mode-revision", "mode-collaborative");
    editor.classList.add(`mode-${currentWritingMode}`);
  }
  if (els.createView) {
    els.createView.classList.remove("writing-mode-free", "writing-mode-oracle", "writing-mode-forge", "writing-mode-image", "writing-mode-ending", "writing-mode-revision", "writing-mode-collaborative");
    els.createView.classList.add(`writing-mode-${currentWritingMode}`);
  }
  renderImagePromptChoices();
  renderEndingTitleRail();
  renderRewriteStoryChoices();
  renderCollaborativeWorkspace();
}

function selectImagePrompt(promptId, options = {}) {
  const { preserveText = false } = options;
  selectedImagePromptId = promptId;
  const prompt = IMAGE_STORY_PROMPTS.find(item => item.id === selectedImagePromptId);
  document.querySelectorAll("[data-image-prompt]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.imagePrompt === selectedImagePromptId ? "true" : "false");
  });
  if (!prompt) return;
  if (!preserveText && els.storyTitle && !els.storyTitle.value.trim()) els.storyTitle.value = `Cuento de ${prompt.title}`;
  if (els.storyBody && (!preserveText || !els.storyBody.value.trim())) els.storyBody.placeholder = `Escribe un cuento inspirado en "${prompt.title}". ${prompt.hint}`;
}

function renderImagePromptChoices() {
  const grid = document.getElementById("imagePromptGrid");
  if (!grid || grid.dataset.rendered === "true") return;
  grid.innerHTML = IMAGE_STORY_PROMPTS.map(prompt => `
    <button class="prompt-image-card" type="button" role="listitem" data-image-prompt="${escapeHtml(prompt.id)}" aria-pressed="false" style="--image-scene: ${escapeHtml(prompt.scene)}">
      <strong>${escapeDisplayText(prompt.title)}</strong>
      <span>${escapeDisplayText(prompt.hint)}</span>
    </button>
  `).join("");
  grid.querySelectorAll("[data-image-prompt]").forEach(button => {
    button.addEventListener("click", () => selectImagePrompt(button.dataset.imagePrompt || ""));
  });
  grid.dataset.rendered = "true";
}

function selectEndingPrompt(promptId, options = {}) {
  const { preserveText = false } = options;
  selectedEndingPromptId = promptId;
  const prompt = ALTERNATIVE_ENDING_PROMPTS.find(item => item.id === selectedEndingPromptId);
  document.querySelectorAll("[data-ending-rail-prompt]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.endingRailPrompt === selectedEndingPromptId ? "true" : "false");
  });
  const panel = document.getElementById("lockedEndingStory");
  const title = document.getElementById("lockedEndingTitle");
  const text = document.getElementById("lockedEndingText");
  if (!prompt) return;
  if (title) title.textContent = prompt.title;
  if (text) text.textContent = prompt.text;
  if (panel) panel.hidden = false;
  if (!preserveText && els.storyTitle) els.storyTitle.value = `Final alternativo de ${prompt.title}`;
  if (els.storyBody) {
    if (!preserveText) els.storyBody.value = "";
    els.storyBody.placeholder = "Ahora escribe solamente el final alternativo. El texto anterior esta bloqueado.";
    updateStoryWordCount();
  }
}

function renderEndingTitleRail() {
  const list = document.getElementById("endingTitleRailList");
  if (!list || list.dataset.rendered === "true") return;
  list.innerHTML = ALTERNATIVE_ENDING_PROMPTS.map(prompt => `
    <button class="ending-title-rail-button" type="button" role="listitem" data-ending-rail-prompt="${escapeHtml(prompt.id)}" aria-pressed="false">
      ${escapeDisplayText(prompt.title)}
    </button>
  `).join("");
  list.querySelectorAll("[data-ending-rail-prompt]").forEach(button => {
    button.addEventListener("click", () => {
      selectEndingPrompt(button.dataset.endingRailPrompt || "");
      document.getElementById("lockedEndingStory")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
  list.dataset.rendered = "true";
}

function getRewriteCandidates() {
  return (state.stories || [])
    .filter(story => !story.deleted && !["hidden", "deleted", "draft"].includes(story.status || "published"))
    .filter(story => (story.course || story.curso || "") === (state.course || "") || isStoryOwnedByCurrentUser(story))
    .slice(0, 24);
}

function getTeacherCorrectionItems(story = {}) {
  const items = [
    ["Fortalezas", story.feedbackStrengths],
    ["Aspectos por mejorar", story.feedbackToImprove],
    ["Sugerencias", story.feedbackSuggestions],
    ["Comentario final", story.feedbackGeneral],
    ["Revisión docente", story.teacherReview || story.hiddenReason || story.returnedReason]
  ];
  return items
    .map(([label, value]) => ({ label, value: cleanDisplayText(value || "").trim() }))
    .filter(item => item.value);
}

function storyHasPrivateTeacherCorrections(story = {}) {
  return getTeacherCorrectionItems(story).length > 0
    || ["returned", "hidden"].includes(story.status || "")
    || Number(story.privateTeacherAnnotationsOpen || 0) > 0
    || Boolean(story.feedbackAt || story.returnedAt || story.hiddenAt || story.lastPrivateTeacherAnnotationAt);
}

function getPrivateAnnotationStatusLabel(status = "") {
  return status === "resolved" ? "Resuelto" : "Pendiente";
}

function normalizePrivateTeacherAnnotation(id, data = {}) {
  return {
    id,
    storyId: cleanDisplayText(data.storyId || ""),
    storyTitle: cleanDisplayText(data.storyTitle || ""),
    studentEmail: cleanDisplayText(data.studentEmail || ""),
    studentName: cleanDisplayText(data.studentName || ""),
    teacherId: cleanDisplayText(data.teacherId || ""),
    teacherName: cleanDisplayText(data.teacherName || "Docente"),
    courseId: cleanDisplayText(data.courseId || data.course || ""),
    targetText: cleanDisplayText(data.targetText || ""),
    comment: cleanDisplayText(data.comment || ""),
    status: cleanDisplayText(data.status || "open"),
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || "",
    resolvedAt: data.resolvedAt?.toDate ? data.resolvedAt.toDate().toISOString() : data.resolvedAt || ""
  };
}

function getStoryOwnerEmail(story = {}) {
  return cleanDisplayText(story.authorEmail || story.studentEmail || story.ownerEmail || story.userEmail || story.createdBy || "");
}

function getStoryCourseValue(story = {}) {
  return cleanDisplayText(story.courseId || story.course || story.curso || state.course || "");
}

async function loadPrivateTeacherAnnotations(story = {}) {
  if (!state.firebase || !story?.id || (!hasStaffPermissions() && !isStoryOwnedByCurrentUser(story))) return [];
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  try {
    const annotationsRef = firestore.collection(db, "stories", story.id, "privateAnnotations");
    const annotationsQuery = firestore.query(annotationsRef, firestore.orderBy("createdAt", "asc"));
    const snapshot = await firestore.getDocs(annotationsQuery);
    return snapshot.docs
      .map(doc => normalizePrivateTeacherAnnotation(doc.id, doc.data()))
      .filter(annotation => annotation.status !== "deleted");
  } catch (error) {
    console.error("No se pudieron cargar las correcciones privadas del docente.", error);
    return [];
  }
}

async function savePrivateTeacherAnnotation(story = {}, fragment = "", comment = "") {
  if (!state.firebase || !hasStaffPermissions() || !story?.id) return false;
  const teacherId = state.email || state.rut || state.name || "";
  const studentEmail = getStoryOwnerEmail(story) || cleanDisplayText(story.authorId || story.author || "");
  const courseId = getStoryCourseValue(story);
  const cleanFragment = cleanDisplayText(fragment || "").slice(0, 700);
  const cleanComment = cleanDisplayText(comment || "").slice(0, 900);
  if (!teacherId || !studentEmail || !cleanComment) return false;

  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  const annotation = {
    storyId: story.id,
    storyTitle: story.title || "",
    studentEmail,
    studentName: story.author || "",
    teacherId,
    teacherName: state.name || "Docente",
    courseId,
    course: courseId,
    targetText: cleanFragment,
    comment: cleanComment,
    status: "open",
    createdAt: firestore.serverTimestamp(),
    updatedAt: firestore.serverTimestamp()
  };
  await firestore.addDoc(firestore.collection(db, "stories", story.id, "privateAnnotations"), annotation);
  const nextOpen = Math.max(0, Number(story.privateTeacherAnnotationsOpen || 0)) + 1;
  await firestore.updateDoc(firestore.doc(db, "stories", story.id), {
    privateTeacherAnnotationsOpen: nextOpen,
    privateTeacherAnnotationsCount: Math.max(0, Number(story.privateTeacherAnnotationsCount || 0)) + 1,
    lastPrivateTeacherAnnotationAt: firestore.serverTimestamp(),
    lastPrivateTeacherAnnotationBy: teacherId,
    updatedAt: firestore.serverTimestamp()
  });
  Object.assign(story, {
    privateTeacherAnnotationsOpen: nextOpen,
    privateTeacherAnnotationsCount: Math.max(0, Number(story.privateTeacherAnnotationsCount || 0)) + 1,
    lastPrivateTeacherAnnotationBy: teacherId
  });
  renderStories();
  return true;
}

async function resolvePrivateTeacherAnnotation(story = {}, annotationId = "") {
  if (!state.firebase || !story?.id || !annotationId || !isStoryOwnedByCurrentUser(story)) return;
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  await firestore.updateDoc(firestore.doc(db, "stories", story.id, "privateAnnotations", annotationId), {
    status: "resolved",
    resolvedAt: firestore.serverTimestamp(),
    resolvedBy: state.email || state.rut || state.name || "",
    resolvedByName: state.name || "Estudiante",
    updatedAt: firestore.serverTimestamp()
  });
  const nextOpen = Math.max(0, Number(story.privateTeacherAnnotationsOpen || 0) - 1);
  await firestore.updateDoc(firestore.doc(db, "stories", story.id), {
    privateTeacherAnnotationsOpen: nextOpen,
    lastPrivateTeacherAnnotationResolvedAt: firestore.serverTimestamp(),
    updatedAt: firestore.serverTimestamp()
  });
  story.privateTeacherAnnotationsOpen = nextOpen;
  story.privateAnnotations = (story.privateAnnotations || []).filter(item => item.id !== annotationId);
  renderRewriteTeacherCorrections(story, story.privateAnnotations || []);
  renderRewriteStoryChoices();
}

async function finalizePrivateTeacherAnnotation(story = {}, annotationId = "") {
  if (!state.firebase || !story?.id || !annotationId || !hasStaffPermissions()) return;
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  await firestore.updateDoc(firestore.doc(db, "stories", story.id, "privateAnnotations", annotationId), {
    status: "finalized",
    finalizedAt: firestore.serverTimestamp(),
    finalizedBy: state.email || state.rut || state.name || "",
    finalizedByName: state.name || "Docente",
    updatedAt: firestore.serverTimestamp()
  });
  story.privateAnnotations = await loadPrivateTeacherAnnotations(story);
  renderRevisionAnnotationsList(story, story.privateAnnotations);
}

function getAnnotationBadgeLabel(status = "") {
  if (status === "resolved") return "Resuelto por estudiante";
  if (status === "finalized") return "Finalizado";
  return "Pendiente";
}

function captureRevisionSelection() {
  if (!els.revisionWorkspaceDialog?.open) return;
  const selection = window.getSelection?.();
  const selectedText = String(selection?.toString() || "").trim();
  if (!selectedText) return;
  if (els.revisionDocumentText && selection?.anchorNode && !els.revisionDocumentText.contains(selection.anchorNode)) return;
  if (els.revisionSelectedText) els.revisionSelectedText.value = selectedText.slice(0, 700);
}

function renderRevisionDocument(story = {}) {
  if (!els.revisionDocumentText) return;
  els.revisionDocumentText.replaceChildren();
  const title = document.createElement("h2");
  title.textContent = story.title || "Cuento sin título";
  els.revisionDocumentText.append(title);
  const paragraphs = String(story.body || "")
    .split(/\n\s*\n/)
    .map(part => part.trim())
    .filter(Boolean);
  (paragraphs.length ? paragraphs : [story.body || "Sin contenido"]).forEach(paragraph => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    els.revisionDocumentText.append(p);
  });
}

function renderRevisionAnnotationsList(story = {}, annotations = []) {
  if (!els.revisionAnnotationsList) return;
  els.revisionAnnotationsList.replaceChildren();
  if (!annotations.length) {
    const empty = document.createElement("p");
    empty.className = "revision-empty";
    empty.textContent = "Aún no hay observaciones privadas para este cuento.";
    els.revisionAnnotationsList.append(empty);
    return;
  }
  annotations
    .slice()
    .sort((a, b) => {
      const order = { open: 0, resolved: 1, finalized: 2 };
      return (order[a.status] ?? 3) - (order[b.status] ?? 3);
    })
    .forEach(annotation => {
      const card = document.createElement("article");
      card.className = `revision-annotation-card is-${annotation.status || "open"}`;
      const header = document.createElement("div");
      header.className = "revision-annotation-header";
      const teacher = document.createElement("strong");
      teacher.textContent = annotation.teacherName || "Docente";
      const badge = document.createElement("span");
      badge.textContent = getAnnotationBadgeLabel(annotation.status);
      header.append(teacher, badge);
      const quote = document.createElement("blockquote");
      quote.textContent = annotation.targetText || "Comentario general";
      const body = document.createElement("p");
      body.textContent = annotation.comment || "";
      card.append(header, quote, body);
      if (hasStaffPermissions() && annotation.status === "resolved") {
        const finalizeBtn = document.createElement("button");
        finalizeBtn.type = "button";
        finalizeBtn.className = "secondary-button compact-button";
        finalizeBtn.textContent = "Dar por finalizado";
        finalizeBtn.addEventListener("click", async () => {
          finalizeBtn.disabled = true;
          try {
            await finalizePrivateTeacherAnnotation(story, annotation.id);
          } catch (error) {
            finalizeBtn.disabled = false;
            console.error("No se pudo finalizar la observación.", error);
          }
        });
        card.append(finalizeBtn);
      }
      els.revisionAnnotationsList.append(card);
    });
}

async function openRevisionWorkspaceDialog(storyId = "") {
  if (!hasStaffPermissions() || !els.revisionWorkspaceDialog) return;
  const story = (state.stories || []).find(item => item.id === storyId) || getVisibleStoriesForDialogs().find(item => item.id === storyId);
  if (!story) return;
  els.revisionWorkspaceDialog.dataset.storyId = story.id || "";
  if (els.revisionWorkspaceTitle) els.revisionWorkspaceTitle.textContent = story.title || "Revisar cuento";
  if (els.revisionSelectedText) els.revisionSelectedText.value = "";
  if (els.revisionAnnotationComment) els.revisionAnnotationComment.value = "";
  renderRevisionDocument(story);
  story.privateAnnotations = await loadPrivateTeacherAnnotations(story);
  renderRevisionAnnotationsList(story, story.privateAnnotations);
  els.revisionWorkspaceDialog.showModal();
}

async function handleRevisionAnnotationSubmit(event) {
  event.preventDefault();
  const storyId = els.revisionWorkspaceDialog?.dataset.storyId || "";
  const story = (state.stories || []).find(item => item.id === storyId);
  if (!story) return;
  const fragment = els.revisionSelectedText?.value?.trim() || "";
  const comment = els.revisionAnnotationComment?.value?.trim() || "";
  if (!fragment) {
    alert("Selecciona una palabra, oración o párrafo del cuento antes de guardar la observación.");
    return;
  }
  if (!comment) return;
  try {
    await savePrivateTeacherAnnotation(story, fragment, comment);
    if (els.revisionAnnotationComment) els.revisionAnnotationComment.value = "";
    if (els.revisionSelectedText) els.revisionSelectedText.value = "";
    story.privateAnnotations = await loadPrivateTeacherAnnotations(story);
    renderRevisionAnnotationsList(story, story.privateAnnotations);
  } catch (error) {
    console.error("No se pudo guardar la observación privada.", error);
    alert("No se pudo guardar la observación. Revisa tu conexión e intenta nuevamente.");
  }
}

function renderRewriteTeacherCorrections(story = {}, privateAnnotations = story.privateAnnotations || []) {
  const panel = document.getElementById("rewriteTeacherCorrections");
  if (!panel) return;
  const canView = isStoryOwnedByCurrentUser(story);
  const resolvedHidden = (privateAnnotations || []).filter(annotation => annotation.status === "open");
  const corrections = canView ? getTeacherCorrectionItems(story) : [];
  const hasItems = resolvedHidden.length || corrections.length;
  if (!hasItems) {
    panel.hidden = true;
    panel.replaceChildren();
    return;
  }
  panel.hidden = false;
  panel.innerHTML = `
    <div class="rewrite-private-heading">
      <strong>Correcciones privadas del docente</strong>
      <p>Solo tú puedes ver estas notas. Cuando corrijas una, márcala como resuelta.</p>
    </div>
    <div class="rewrite-annotation-layout">
      <div class="rewrite-source-preview">
        <span>Fragmentos observados</span>
        ${(resolvedHidden.length ? resolvedHidden : corrections).map(item => `
          <mark>${escapeDisplayText(item.targetText || item.value || "Comentario general del cuento")}</mark>
        `).join("")}
      </div>
      <div class="rewrite-comments-rail" aria-label="Comentarios privados del docente">
        ${resolvedHidden.map(annotation => `
          <article class="rewrite-comment-card" data-private-annotation="${escapeHtml(annotation.id)}">
            <div class="rewrite-comment-card-header">
              <strong>${escapeDisplayText(annotation.teacherName || "Docente")}</strong>
              <span>${escapeDisplayText(getPrivateAnnotationStatusLabel(annotation.status))}</span>
            </div>
            ${annotation.targetText ? `<blockquote>${escapeDisplayText(annotation.targetText)}</blockquote>` : ""}
            <p>${escapeDisplayText(annotation.comment)}</p>
            <button class="secondary-button compact-button" type="button" data-resolve-private-annotation="${escapeHtml(annotation.id)}">✓ Solucionado</button>
          </article>
        `).join("")}
        ${corrections.map(item => `
          <article class="rewrite-comment-card rewrite-comment-card-legacy">
            <div class="rewrite-comment-card-header">
              <strong>${escapeDisplayText(item.label)}</strong>
              <span>Pendiente</span>
            </div>
            <p>${escapeDisplayText(item.value)}</p>
          </article>
        `).join("")}
      </div>
    </div>
  `;
  panel.querySelectorAll("[data-resolve-private-annotation]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await resolvePrivateTeacherAnnotation(story, button.dataset.resolvePrivateAnnotation || "");
      } catch (error) {
        button.disabled = false;
        console.error("No se pudo marcar la corrección como resuelta.", error);
      }
    });
  });
}

function getRewriteActionLabel(action = selectedRewriteAction) {
  return action === "edit" ? "Editar cuento" : "Nueva versión";
}

async function selectRewriteStory(storyId, options = {}) {
  const { preserveText = false, action = selectedRewriteAction || "new-version" } = options;
  selectedRewriteStoryId = storyId;
  selectedRewriteAction = action;
  const story = (state.stories || []).find(item => item.id === selectedRewriteStoryId);
  document.querySelectorAll("[data-rewrite-story]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.rewriteStory === selectedRewriteStoryId ? "true" : "false");
  });
  const panel = document.getElementById("lockedRewriteStory");
  const title = document.getElementById("lockedRewriteTitle");
  const text = document.getElementById("lockedRewriteText");
  if (!story) return;
  if (title) title.textContent = story.title || "Cuento sin titulo";
  if (text) text.textContent = story.body || "";
  if (action === "edit") {
    renderRewriteTeacherCorrections(story);
    story.privateAnnotations = await loadPrivateTeacherAnnotations(story);
    renderRewriteTeacherCorrections(story, story.privateAnnotations);
  } else {
    document.getElementById("rewriteTeacherCorrections")?.setAttribute("hidden", "");
  }
  if (panel) panel.hidden = false;
  if (!preserveText && els.storyTitle) {
    els.storyTitle.value = action === "edit"
      ? (story.title || "")
      : `Nueva version de ${story.title || "un cuento"}`;
  }
  if (els.storyBody) {
    if (!preserveText) els.storyBody.value = action === "edit" ? (story.body || "") : "";
    els.storyBody.placeholder = action === "edit"
      ? "Edita tu cuento mirando las correcciones privadas del docente."
      : "Escribe aqui tu nueva version. Debe tener al menos 350 caracteres y cambios claros.";
    updateStoryWordCount();
  }
  document.getElementById("lockedRewriteStory")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function renderRewriteStoryChoices() {
  const grid = document.getElementById("rewriteStoryGrid");
  if (!grid) return;
  const candidates = getRewriteCandidates();
  if (!candidates.length) {
    grid.innerHTML = `<div class="empty-state">Aun no hay cuentos disponibles para reescritura.</div>`;
    return;
  }
  grid.innerHTML = candidates.map(story => {
    const own = isStoryOwnedByCurrentUser(story);
    const hasCorrections = own && storyHasPrivateTeacherCorrections(story);
    return `
    <article class="rewrite-story-card${hasCorrections ? " has-private-corrections" : ""}" role="listitem" data-rewrite-story="${escapeHtml(story.id)}" aria-pressed="${story.id === selectedRewriteStoryId ? "true" : "false"}">
      ${hasCorrections ? `<span class="rewrite-correction-dot" title="Tu docente dejó correcciones privadas"></span>` : ""}
      <strong>${escapeDisplayText(story.title || "Cuento sin titulo")}</strong>
      <span>${escapeDisplayText(story.author || "Autor anonimo")}</span>
      <div class="rewrite-story-actions">
        ${own ? `<button class="secondary-button compact-button" type="button" data-rewrite-edit="${escapeHtml(story.id)}">Editar cuento</button>` : ""}
        <button class="secondary-button compact-button" type="button" data-rewrite-version="${escapeHtml(story.id)}">Nueva versión</button>
      </div>
    </article>`;
  }).join("");
  grid.querySelectorAll("[data-rewrite-edit]").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();
      selectRewriteStory(button.dataset.rewriteEdit || "", { action: "edit" });
    });
  });
  grid.querySelectorAll("[data-rewrite-version]").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();
      selectRewriteStory(button.dataset.rewriteVersion || "", { action: "new-version" });
    });
  });
  if (selectedRewriteStoryId && !candidates.some(story => story.id === selectedRewriteStoryId)) {
    selectedRewriteStoryId = "";
    document.getElementById("lockedRewriteStory")?.setAttribute("hidden", "");
  }
}

function getSelectedEndingPrompt() {
  return ALTERNATIVE_ENDING_PROMPTS.find(item => item.id === selectedEndingPromptId) || null;
}

function openCompleteClassicStory() {
  const prompt = getSelectedEndingPrompt();
  if (!prompt || !els.completeClassicDialog) return;
  const ending = CLASSIC_STORY_ENDINGS[prompt.id] || "";
  if (els.completeClassicTitle) els.completeClassicTitle.textContent = prompt.title;
  if (els.completeClassicBody) {
    els.completeClassicBody.textContent = `${prompt.text}\n\nFinal original:\n${ending}`;
  }
  els.completeClassicDialog.showModal();
  window.setTimeout(() => els.closeCompleteClassicBtn?.focus(), 0);
}

function getSelectedRewriteStory() {
  return (state.stories || []).find(item => item.id === selectedRewriteStoryId) || null;
}

function getCollaborativeTemplate(templateId = selectedCollaborativeTemplateId) {
  return COLLABORATIVE_TEMPLATES.find(template => template.id === templateId) || COLLABORATIVE_TEMPLATES[1];
}

function getCollaborativeStoriesForCourse() {
  const course = cleanDisplayText(state.course || "").trim();
  return (state.stories || [])
    .filter(story => story.storyType === "collaborative" || story.writingMode === "collaborative")
    .filter(story => !["hidden", "deleted", "draft"].includes(story.status || "published"))
    .filter(story => !course || cleanDisplayText(story.course || story.curso || "").trim() === course)
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
}

function getCurrentCollaborativeIdentity() {
  return String(getCurrentStudentId() || state.email || state.rut || state.name || "").trim().toLowerCase();
}

function getPendingCollaborativeStoriesForStudent() {
  const currentIdentity = getCurrentCollaborativeIdentity();
  if (!currentIdentity) return [];
  return getCollaborativeStoriesForCourse()
    .filter(story => (story.collaborativeStatus || "active") === "active")
    .filter(story => String(story.currentAssignedStudentId || "").trim().toLowerCase() === currentIdentity)
    .filter(story => getCollaborativeNextPart(story));
}

function getCollaborativeFragments(story = {}) {
  return Array.isArray(story.collaborativeFragments)
    ? story.collaborativeFragments
        .map(fragment => ({ ...fragment, text: cleanDisplayText(fragment.text || ""), author: cleanDisplayText(fragment.author || "") }))
        .sort((a, b) => Number(a.partIndex || 0) - Number(b.partIndex || 0))
    : [];
}

function getCollaborativeNextPart(story = null, templateId = selectedCollaborativeTemplateId) {
  const template = getCollaborativeTemplate(story?.collaborativeTemplateId || templateId);
  const usedIndexes = new Set(getCollaborativeFragments(story || {}).map(fragment => Number(fragment.partIndex)));
  return template.parts.find(part => !usedIndexes.has(part.index)) || null;
}

function getCollaborativeAuthorNames(fragments = []) {
  return [...new Set(fragments.map(fragment => cleanDisplayText(fragment.author || "").trim()).filter(Boolean))];
}

function getCollaborativeAssignmentForPart(story = {}, partIndex = 0) {
  const assignments = Array.isArray(story.collaborativeAssignments) ? story.collaborativeAssignments : [];
  return assignments.find(item => Number(item.partIndex) === Number(partIndex)) || null;
}

function getNextCollaborativeAssignment(story = {}, nextPart = null) {
  const part = nextPart || getCollaborativeNextPart(story);
  if (!part) return null;
  return getCollaborativeAssignmentForPart(story, part.index);
}

function buildCollaborativeStoryBody({ title, template, fragments, course }) {
  const ordered = [...fragments].sort((a, b) => Number(a.partIndex || 0) - Number(b.partIndex || 0));
  const partsText = ordered.map(fragment => {
    const part = template.parts[Number(fragment.partIndex)] || { title: fragment.partTitle || "Parte" };
    return `${part.title}\n${cleanDisplayText(fragment.text || "").trim()}`;
  }).join("\n\n");
  const authors = getCollaborativeAuthorNames(ordered);
  const footer = [
    authors.length ? `Autores: ${authors.join(", ")}.` : "",
    course ? `Curso: ${formatCourseLabel(course)}.` : ""
  ].filter(Boolean).join("\n");
  return [partsText || title, footer].filter(Boolean).join("\n\n");
}

function getSelectedCollaborativeStory() {
  const source = isStudentRole() ? getPendingCollaborativeStoriesForStudent() : getCollaborativeStoriesForCourse();
  return source.find(story => story.id === selectedCollaborativeStoryId) || null;
}

function updateCollaborativeTurnUI() {
  const story = getSelectedCollaborativeStory();
  const template = getCollaborativeTemplate(story?.collaborativeTemplateId);
  const nextPart = getCollaborativeNextPart(story, template.id);
  updateCollaborativeEditorVisibility(Boolean(story && nextPart));
  const turnPanel = document.getElementById("collaborativeTurnPanel");
  const turnTitle = document.getElementById("collaborativeTurnTitle");
  const turnInstruction = document.getElementById("collaborativeTurnInstruction");
  const preview = document.getElementById("collaborativePreview");
  const previewBody = document.getElementById("collaborativePreviewBody");
  if (turnPanel) turnPanel.hidden = !nextPart;
  if (turnTitle) turnTitle.textContent = nextPart ? `Te corresponde: ${nextPart.title}` : "Cuento completo";
  if (turnInstruction) {
    turnInstruction.textContent = nextPart
      ? `En esta parte debes ${nextPart.instruction.charAt(0).toLowerCase()}${nextPart.instruction.slice(1)} Lee lo anterior y continua la misma historia sin cambiarla bruscamente.`
      : "Todas las partes de esta plantilla ya fueron escritas.";
  }
  if (preview && previewBody) {
    const fragments = getCollaborativeFragments(story || {});
    preview.hidden = !fragments.length;
    previewBody.innerHTML = fragments.map(fragment => {
      const part = template.parts[Number(fragment.partIndex)] || { title: fragment.partTitle || "Parte" };
      return `<section><strong>${escapeDisplayText(part.title)}</strong><p>${escapeDisplayText(fragment.text || "")}</p><small>${escapeDisplayText(fragment.author || "Autor/a")}</small></section>`;
    }).join("");
  }
  if (els.storyBody && currentWritingMode === "collaborative") {
    els.storyBody.placeholder = nextPart ? nextPart.instruction : "Este cuento colaborativo ya completo sus partes.";
  }
}

function updateCollaborativeEditorVisibility(hasActiveTurn = false) {
  const editor = document.getElementById("editor");
  if (!editor) return;
  const listOnly = currentWritingMode === "collaborative" && isStudentRole() && !hasActiveTurn;
  editor.classList.toggle("collaborative-list-only", listOnly);
}

function selectCollaborativeTemplate(templateId) {
  if (isStudentRole()) return;
  selectedCollaborativeTemplateId = templateId;
  selectedCollaborativeStoryId = "";
  document.querySelectorAll("[data-collaborative-template]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.collaborativeTemplate === selectedCollaborativeTemplateId ? "true" : "false");
  });
  document.querySelectorAll("[data-collaborative-story]").forEach(button => button.setAttribute("aria-pressed", "false"));
  if (els.storyTitle && !els.storyTitle.value.trim()) els.storyTitle.value = "Cuento colaborativo de " + formatCourseLabel(state.course || "mi curso");
  if (els.storyBody) {
    els.storyBody.value = "";
    updateStoryWordCount();
  }
  updateCollaborativeTurnUI();
}

function selectCollaborativeStory(storyId) {
  selectedCollaborativeStoryId = storyId;
  const story = getSelectedCollaborativeStory();
  if (story?.collaborativeTemplateId) selectedCollaborativeTemplateId = story.collaborativeTemplateId;
  document.querySelectorAll("[data-collaborative-story]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.collaborativeStory === selectedCollaborativeStoryId ? "true" : "false");
  });
  document.querySelectorAll("[data-collaborative-template]").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.collaborativeTemplate === selectedCollaborativeTemplateId ? "true" : "false");
  });
  if (story && els.storyTitle) els.storyTitle.value = story.title || "";
  if (els.storyBody) {
    els.storyBody.value = "";
    updateStoryWordCount();
  }
  updateCollaborativeTurnUI();
  if (story) {
    document.getElementById("collaborativeTurnPanel")?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => els.storyBody?.focus(), 180);
  }
}

function renderCollaborativeWorkspace() {
  const templateGrid = document.getElementById("collaborativeTemplateGrid");
  const teacherPanel = document.getElementById("collaborativeTeacherPanel");
  const studentPanel = document.getElementById("collaborativeStudentPanel");
  const pendingList = document.getElementById("collaborativePendingList");
  const intro = document.getElementById("collaborativeModeIntro");
  if (!teacherPanel || !studentPanel || !pendingList) return;
  const staff = hasStaffPermissions();
  teacherPanel.hidden = !staff;
  studentPanel.hidden = staff;
  if (intro) {
    intro.textContent = staff
      ? "Arma grupos por curso, elige una plantilla y asigna automaticamente una parte a cada estudiante."
      : "Aqui aparecen solo las historias que tu docente preparo para ti. Cuando presiones continuar, veras que parte debes escribir y en que consiste.";
  }
  if (staff) {
    renderCollaborativeTeacherSetup();
  } else {
    const pending = getPendingCollaborativeStoriesForStudent();
    pendingList.innerHTML = pending.length
      ? pending.map(story => {
          const template = getCollaborativeTemplate(story.collaborativeTemplateId);
          const fragments = getCollaborativeFragments(story);
          const nextPart = getCollaborativeNextPart(story);
          return `
            <article class="collaborative-pending-card">
              <strong>${escapeDisplayText(story.title || "Cuento colaborativo")}</strong>
              <span>Tu parte: ${escapeDisplayText(nextPart?.title || "Turno")}</span>
              <small>${fragments.length}/${template.parts.length} partes escritas</small>
              <button class="primary-button compact-button" type="button" data-collaborative-story="${escapeHtml(story.id)}">Continuar con la historia</button>
            </article>
          `;
        }).join("")
      : `<div class="empty-state"><strong>No tienes turnos pendientes.</strong><p>Tu docente aun no te ha asignado una parte activa. Cuando sea tu turno, veras una notificacion en la campana.</p></div>`;
    pendingList.querySelectorAll("[data-collaborative-story]").forEach(button => {
      button.addEventListener("click", () => selectCollaborativeStory(button.dataset.collaborativeStory || ""));
    });
  }
  updateCollaborativeTurnUI();
}

function getCollaborativeTeacherCourses() {
  const courses = new Set(normalizeAssignedCourses(state.assignedCourses || []));
  (state.allStudents || []).forEach(student => {
    const course = cleanDisplayText(student.course || student.curso || "").trim();
    if (course) courses.add(course);
  });
  if (state.course) courses.add(state.course);
  return [...courses].sort((a, b) => formatCourseLabel(a).localeCompare(formatCourseLabel(b), "es"));
}

function renderCollaborativeTeacherSetup() {
  const courseSelect = document.getElementById("collaborativeSetupCourse");
  const studentList = document.getElementById("collaborativeStudentList");
  const templateGrid = document.getElementById("collaborativeTemplateGrid");
  const createBtn = document.getElementById("createCollaborativeGroupBtn");
  if (!courseSelect || !studentList || !templateGrid || !createBtn) return;
  const courses = getCollaborativeTeacherCourses();
  const currentCourse = courseSelect.value || state.activeChatCourse || courses[0] || "";
  courseSelect.innerHTML = courses.length
    ? courses.map(course => `<option value="${escapeHtml(course)}">${escapeDisplayText(formatCourseLabel(course))}</option>`).join("")
    : `<option value="">Sin cursos disponibles</option>`;
  courseSelect.value = courses.includes(currentCourse) ? currentCourse : (courses[0] || "");
  templateGrid.innerHTML = COLLABORATIVE_TEMPLATES.map(template => `
    <button class="collaborative-template-card" type="button" role="listitem" data-collaborative-template="${escapeHtml(template.id)}" aria-pressed="${template.id === selectedCollaborativeTemplateId ? "true" : "false"}">
      <strong>${escapeDisplayText(template.title)}</strong>
      <span>${escapeDisplayText(template.subtitle)}</span>
    </button>
  `).join("");
  templateGrid.querySelectorAll("[data-collaborative-template]").forEach(button => {
    button.addEventListener("click", () => selectCollaborativeTemplate(button.dataset.collaborativeTemplate || "classic"));
  });
  const selectedCourse = courseSelect.value;
  const students = (state.allStudents || [])
    .filter(student => cleanDisplayText(student.course || student.curso || "").trim() === selectedCourse)
    .filter(student => student.active !== false && student.disabled !== true)
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
  studentList.innerHTML = students.length
    ? students.map((student, index) => {
        const studentId = cleanDisplayText(student.email || student.rut || student.name || "").trim();
        return `
          <label class="collaborative-student-option">
            <input type="checkbox" value="${escapeHtml(studentId)}" data-student-name="${escapeHtml(student.name || "Estudiante")}" ${index < getCollaborativeTemplate().parts.length ? "checked" : ""} />
            <span>${escapeDisplayText(student.name || "Estudiante")}</span>
          </label>
        `;
      }).join("")
    : `<p class="muted-small">No hay estudiantes cargados para este curso.</p>`;
  courseSelect.onchange = () => renderCollaborativeTeacherSetup();
  createBtn.onclick = createCollaborativeGroupFromTeacherPanel;
}

async function createCollaborativeGroupFromTeacherPanel() {
  if (!hasStaffPermissions()) return alert("Solo docentes pueden crear grupos colaborativos.");
  const titleInput = document.getElementById("collaborativeSetupTitle");
  const courseSelect = document.getElementById("collaborativeSetupCourse");
  const studentList = document.getElementById("collaborativeStudentList");
  const course = courseSelect?.value || "";
  const template = getCollaborativeTemplate();
  const selected = [...(studentList?.querySelectorAll("input[type='checkbox']:checked") || [])]
    .slice(0, template.parts.length)
    .map((input, index) => ({
      studentId: cleanDisplayText(input.value || "").trim(),
      studentName: cleanDisplayText(input.dataset.studentName || "Estudiante"),
      partIndex: index,
      partId: template.parts[index].id,
      partTitle: template.parts[index].title,
      status: index === 0 ? "active" : "pending"
    }))
    .filter(item => item.studentId);
  if (!course) return alert("Selecciona un curso para crear el grupo.");
  if (!selected.length) return alert("Selecciona al menos un estudiante.");
  const now = new Date().toISOString();
  const title = cleanDisplayText(titleInput?.value || "").trim() || `Cuento colaborativo de ${formatCourseLabel(course)}`;
  const first = selected[0];
  const story = {
    id: crypto.randomUUID(),
    title,
    body: `Cuento colaborativo en preparacion.\n\nAutores: ${selected.map(item => item.studentName).join(", ")}.\nCurso: ${formatCourseLabel(course)}.`,
    author: formatCourseLabel(course),
    authorRole: "course",
    authorTitle: "Cuento colaborativo",
    authorId: `course:${course}`,
    authorEmail: "",
    authorEquippedFrame: "",
    authorEquippedTitleEffect: "",
    course,
    curso: course,
    status: "published",
    createdAt: now,
    updatedAt: now,
    publishedAt: now,
    storyType: "collaborative",
    writingMode: "collaborative",
    writingModeLabel: "Cuento colaborativo",
    storySkillsTarget: ["colaboracion", "coherencia", "estructura"],
    collaborativeTemplateId: template.id,
    collaborativeTemplateTitle: template.title,
    collaborativePartCount: template.parts.length,
    collaborativeCurrentPartIndex: 0,
    collaborativeStatus: "active",
    collaborativeAssignments: selected,
    collaborativeFragments: [],
    participantNames: selected.map(item => item.studentName),
    currentAssignedStudentId: first.studentId,
    currentAssignedStudentName: first.studentName,
    currentAssignedPartTitle: first.partTitle,
    lastTurnAuthorId: "",
    lastTurnAuthorName: "",
    lastTurnPartTitle: "",
    fileName: "",
    fileUrl: "",
    fileType: "",
    fileSize: 0,
    ratingSum: 0,
    ratingCount: 0,
    ratingEvents: [],
    comments: []
  };
  if (state.firebase) {
    story.id = await saveStoryToCloud(story);
  } else {
    state.stories.unshift(story);
    persistLocalStories();
  }
  if (titleInput) titleInput.value = "";
  selectedCollaborativeStoryId = story.id;
  renderStories();
  renderCollaborativeWorkspace();
  showPergaminToast("Grupo colaborativo creado. El primer estudiante recibira su turno en la campana.");
}

function validateWritingModeBeforePublication(body) {
  if (currentWritingMode === "image" && !selectedImagePromptId) {
    return "Selecciona una imagen antes de publicar este cuento.";
  }
  if (currentWritingMode === "ending" && !getSelectedEndingPrompt()) {
    return "Selecciona una historia clasica para escribir su final alternativo.";
  }
  if (currentWritingMode === "revision") {
    const original = getSelectedRewriteStory();
    if (!original) return "Selecciona un cuento para trabajar en reescritura.";
    if (selectedRewriteAction === "edit") {
      if (!isStoryOwnedByCurrentUser(original)) return "Solo puedes editar cuentos propios.";
      if (body.length < 20) return "Tu cuento editado debe tener contenido suficiente antes de guardar.";
      return "";
    }
    if (body.length < 350) return "La reescritura debe tener al menos 350 caracteres para ser una nueva version.";
    if (body.trim().toLowerCase() === String(original.body || "").trim().toLowerCase()) {
      return "La nueva version no puede ser igual al cuento original.";
    }
  }
  if (currentWritingMode === "collaborative") {
    if (!state.course) return "Necesitas pertenecer a un curso para escribir un cuento colaborativo.";
    const story = getSelectedCollaborativeStory();
    if (!story) return "Selecciona un turno pendiente y presiona Continuar con la historia.";
    const assigned = String(story.currentAssignedStudentId || "").trim().toLowerCase();
    if (assigned !== getCurrentCollaborativeIdentity()) return "Este turno no esta asignado a tu usuario.";
    const nextPart = getCollaborativeNextPart(story);
    if (!nextPart) return "Este cuento colaborativo ya tiene todas sus partes.";
    if (body.length < 80) return "Tu parte colaborativa debe tener al menos 80 caracteres para aportar a la historia.";
  }
  return "";
}

function buildPublishedStoryBody(body) {
  if (currentWritingMode === "ending") {
    const prompt = getSelectedEndingPrompt();
    if (prompt) return `${prompt.text}\n\nFinal alternativo:\n${body}`;
  }
  if (currentWritingMode === "revision") {
    const original = getSelectedRewriteStory();
    if (selectedRewriteAction === "edit") return body;
    if (original) return `Versi\u00f3n reescritura de "${original.title || "cuento original"}"\n\n${body}`;
  }
  return body;
}

function buildPublishedStoryTitle(title) {
  if (currentWritingMode === "revision") {
    const original = getSelectedRewriteStory();
    if (selectedRewriteAction === "edit") return title;
    if (original) return `Versi\u00f3n reescritura de "${original.title || "cuento original"}": ${title}`;
  }
  return title;
}

function getWritingModeMetadata() {
  const config = getCurrentWritingModeConfig();
  const imagePrompt = IMAGE_STORY_PROMPTS.find(item => item.id === selectedImagePromptId) || null;
  const endingPrompt = getSelectedEndingPrompt();
  const rewriteStory = getSelectedRewriteStory();
  return {
    writingMode: currentWritingMode,
    writingModeLabel: config.label,
    storySkillsTarget: [...config.skills],
    storyEvidence: buildStoryEvidence(),
    imagePrompt: currentWritingMode === "image" && imagePrompt ? { id: imagePrompt.id, title: imagePrompt.title, hint: imagePrompt.hint } : null,
    alternativeEndingPrompt: currentWritingMode === "ending" && endingPrompt ? { id: endingPrompt.id, title: endingPrompt.title, lockedText: endingPrompt.text } : null,
    collaborativePrompt: currentWritingMode === "collaborative" ? {
      templateId: selectedCollaborativeTemplateId,
      existingStoryId: selectedCollaborativeStoryId || "",
      nextPart: getCollaborativeNextPart(getSelectedCollaborativeStory())
    } : null,
    rewriteSource: currentWritingMode === "revision" && rewriteStory ? {
      id: rewriteStory.id,
      title: rewriteStory.title || "",
      author: rewriteStory.author || "",
      authorId: rewriteStory.authorId || "",
      authorEmail: rewriteStory.authorEmail || "",
      action: selectedRewriteAction || "new-version"
    } : null
  };
}

async function saveCollaborativeStoryTurn(rawTitle, rawBody) {
  const existing = getSelectedCollaborativeStory();
  const template = getCollaborativeTemplate(existing?.collaborativeTemplateId || selectedCollaborativeTemplateId);
  const nextPart = getCollaborativeNextPart(existing, template.id);
  if (!nextPart) throw new Error("No hay turno colaborativo disponible.");
  if (!existing) throw new Error("El cuento colaborativo debe ser creado por un docente.");
  if (String(existing.currentAssignedStudentId || "").trim().toLowerCase() !== getCurrentCollaborativeIdentity()) {
    throw new Error("Este turno no esta asignado al usuario actual.");
  }
  const course = state.course || "";
  const now = new Date().toISOString();
  const fragment = {
    id: crypto.randomUUID(),
    partId: nextPart.id,
    partIndex: nextPart.index,
    partTitle: nextPart.title,
    instruction: nextPart.instruction,
    text: rawBody.trim(),
    author: state.name || "Estudiante",
    authorId: state.email || state.rut || state.name,
    authorEmail: state.email || "",
    createdAt: now
  };
  const fragments = [...getCollaborativeFragments(existing || {}), fragment]
    .sort((a, b) => Number(a.partIndex || 0) - Number(b.partIndex || 0));
  const assignments = (Array.isArray(existing.collaborativeAssignments) ? existing.collaborativeAssignments : [])
    .map(assignment => Number(assignment.partIndex) === Number(nextPart.index)
      ? { ...assignment, status: "completed", completedAt: now }
      : { ...assignment });
  const nextAfterSave = template.parts.find(part => !new Set(fragments.map(item => Number(item.partIndex))).has(part.index)) || null;
  const nextAssignment = nextAfterSave ? assignments.find(item => Number(item.partIndex) === Number(nextAfterSave.index)) : null;
  if (nextAssignment) nextAssignment.status = "active";
  const participantNames = getCollaborativeAuthorNames(fragments);
  const completed = fragments.length >= template.parts.length;
  const title = existing?.title || rawTitle || `Cuento colaborativo de ${formatCourseLabel(course)}`;
  const body = buildCollaborativeStoryBody({ title, template, fragments, course });
  const payload = {
    title,
    body,
    author: formatCourseLabel(course || "Curso"),
    authorRole: "course",
    authorTitle: "Cuento colaborativo",
    authorId: `course:${course || "sin-curso"}`,
    authorEmail: "",
    authorEquippedFrame: "",
    authorEquippedTitleEffect: "",
    course,
    curso: course,
    status: "published",
    updatedAt: now,
    storyType: "collaborative",
    writingMode: "collaborative",
    writingModeLabel: "Cuento colaborativo",
    storySkillsTarget: ["colaboracion", "coherencia", "estructura"],
    collaborativeTemplateId: template.id,
    collaborativeTemplateTitle: template.title,
    collaborativePartCount: template.parts.length,
    collaborativeCurrentPartIndex: completed ? template.parts.length : nextPart.index + 1,
    collaborativeStatus: completed ? "completed" : "active",
    collaborativeAssignments: assignments,
    collaborativeFragments: fragments,
    participantNames,
    currentAssignedStudentId: completed ? "" : (nextAssignment?.studentId || ""),
    currentAssignedStudentName: completed ? "" : (nextAssignment?.studentName || ""),
    currentAssignedPartTitle: completed ? "" : (nextAfterSave?.title || ""),
    lastTurnAuthorId: fragment.authorId,
    lastTurnAuthorName: fragment.author,
    lastTurnPartTitle: fragment.partTitle
  };

  if (existing) {
    Object.assign(existing, payload);
    if (state.firebase) {
      const { firestore } = state.firebase;
      await firestore.updateDoc(firestore.doc(firestore.getFirestore(), "stories", existing.id), payload);
    } else {
      persistLocalStories();
    }
  } else {
    const story = {
      id: crypto.randomUUID(),
      createdAt: now,
      publishedAt: now,
      fileName: "",
      fileUrl: "",
      fileType: "",
      fileSize: 0,
      ratingSum: 0,
      ratingCount: 0,
      ratingEvents: [],
      comments: [],
      ...payload
    };
    if (state.firebase) {
      story.id = await saveStoryToCloud(story);
    } else {
      state.stories.unshift(story);
      persistLocalStories();
    }
    selectedCollaborativeStoryId = story.id;
  }
  renderStories();
  renderCollaborativeWorkspace();
}

function buildStoryEvidence() {
  const body = els.storyBody?.value || "";
  const title = els.storyTitle?.value || "";
  const connectorPattern = /\b(y|e|ni|pero|sin embargo|aunque|porque|ya que|por eso|por lo tanto|luego|despues|antes|ademas|asimismo|en conclusion|en resumen)\b/gi;
  return {
    hasTitle: Boolean(title.trim()),
    wordCount: countStoryWords(body),
    paragraphCount: body.split(/\n\s*\n|\n/).filter(part => part.trim()).length,
    connectorsUsed: (body.match(connectorPattern) || []).length,
    oracleIdeasUsed: Array.isArray(currentOracleResults) ? currentOracleResults.length : 0,
    charactersForged: Array.isArray(currentCharacterForges) ? currentCharacterForges.length : 0,
    hasAttachedFile: Boolean(state.selectedFile)
  };
}
async function initFirebase() {
  try {
    const configModule = await import("./firebase-config.js?v=5");
    if (modularResources.firebase?.createFirebaseContext) {
      state.firebase = await modularResources.firebase.createFirebaseContext(configModule);
    } else {
      const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js");
      const firestore = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js");
      const authModule = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js");
      const app = initializeApp(configModule.firebaseConfig);
      const auth = authModule.getAuth(app);
      await authModule.setPersistence(auth, authModule.browserSessionPersistence);
      state.firebase = { app, firestore, auth, authModule };
    }
    state.driveFolderUrl = configModule.driveFolderUrl || "";
    state.driveUploadEndpoint = configModule.driveUploadEndpoint || "";
    
    // Asignar las llaves de acceso
    state.studentAccessKey = configModule.studentAccessKey || "club123";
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
    state.studentAccessKey = "club123";
    state.docenteAccessKey = "docentes123";
    els.syncStatus.textContent = "";
    els.syncStatus.classList.remove("cloud");
    els.syncStatus.classList.add("offline");
    els.syncStatus.setAttribute("aria-label", "Firebase no conectado");
    els.syncStatus.title = "Firebase no conectado";
    console.error("Firebase INIT ERROR:", error.message, error.stack, error);
    document.title = "FB ERROR: " + error.message;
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

function normalizeStudentLoginIdentity(rawValue = "") {
  const value = cleanDisplayText(rawValue).toLowerCase();
  const normalizedRut = normalizeRut(value);
  if (!normalizedRut) return null;
  const email = value.includes("@")
    ? `${normalizedRut}@${value.split("@").slice(1).join("@")}`
    : `${normalizedRut}@cuentos.cl`;
  if (!email.endsWith("@cuentos.cl")) return null;
  return { email, normalizedRut };
}

function isActiveUserProfile(userData, expectedRole) {
  if (modularResources.auth?.isActiveUserProfile) {
    return modularResources.auth.isActiveUserProfile(userData, expectedRole);
  }
  if (!userData || userData.active === false || userData.disabled === true) return false;
  const canonicalRole = getCanonicalRole(userData.role);
  return expectedRole === "staff"
    ? canonicalRole === "teacher" || canonicalRole === "admin"
    : canonicalRole === expectedRole;
}

function normalizeAssignedCourses(value) {
  const source = Array.isArray(value) ? value : (value ? [value] : []);
  return [...new Set(source
    .map(course => cleanDisplayText(course || "").trim())
    .filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
}

function setSessionFromProfile(userData, email, normalizedRut) {
  state.name = cleanDisplayText(userData.name || "");
  state.role = getCanonicalRole(userData.role);
  state.rut = normalizedRut;
  state.email = email;
  state.course = cleanDisplayText(userData.course || userData.curso || "");
  state.assignedCourses = normalizeAssignedCourses(userData.assignedCourses || userData.chatCourses || []);
  state.activeChatCourse = state.assignedCourses[0] || "";
  state.teacherStorePreview = hasStaffPermissions()
    ? normalizeStudentStats(userData.staffStorePreview || userData.teacherStorePreview || {})
    : null;
}

function clearPersistedSession() {
  sessionStorage.removeItem("story_user_role");
  sessionStorage.removeItem("story_user_name");
  sessionStorage.removeItem("story_user_rut");
  sessionStorage.removeItem("story_user_email");
  sessionStorage.removeItem("story_user_course");
  sessionStorage.removeItem("story_user_assigned_courses");
}

async function restoreAuthenticatedSession() {
  if (!state.firebase) {
    clearPersistedSession();
    return false;
  }

  const { firestore, auth, authModule } = state.firebase;
  await auth.authStateReady();
  const currentUser = auth.currentUser;
  if (!currentUser?.email) {
    clearPersistedSession();
    return false;
  }

  try {
    const email = currentUser.email.toLowerCase();
    const normalizedRut = normalizeRut(email);
    const expectedRole = email.endsWith("@docentes.cl") ? "staff" : "student";
    const userDoc = await firestore.getDoc(firestore.doc(firestore.getFirestore(), "users", email));
    if (!normalizedRut || !userDoc.exists() || !isActiveUserProfile(userDoc.data(), expectedRole)) {
      throw new Error("El perfil no existe, esta deshabilitado o no corresponde al tipo de acceso.");
    }

    setSessionFromProfile(userDoc.data(), email, normalizedRut);
    persistSession();
    await applyUserSession();
    return true;
  } catch (error) {
    console.warn("Se descarto una sesion sin perfil autorizado.", error);
    await authModule.signOut(auth);
    clearPersistedSession();
    return false;
  }
}

async function signInRegisteredProfile(email, code, expectedRole) {
  const { firestore, auth, authModule } = state.firebase;
  let createdAuthUser = false;
  try {
    await authModule.signInWithEmailAndPassword(auth, email, code);
  } catch (authError) {
    if (authError.code !== "auth/user-not-found" && authError.code !== "auth/invalid-credential") {
      throw authError;
    }
    await authModule.createUserWithEmailAndPassword(auth, email, code);
    createdAuthUser = true;
  }

  const userDoc = await firestore.getDoc(
    firestore.doc(firestore.getFirestore(), "users", email)
  );
  if (!userDoc.exists() || !isActiveUserProfile(userDoc.data(), expectedRole)) {
    if (createdAuthUser && auth.currentUser) {
      await authModule.deleteUser(auth.currentUser);
    } else {
      await authModule.signOut(auth);
    }
    return null;
  }
  return userDoc.data();
}

async function handleStudentLogin(event) {
  event.preventDefault();
  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  const code = els.studentCodeInput.value.trim();
  const loginIdentity = normalizeStudentLoginIdentity(els.studentRutInput.value.trim());
  els.studentLoginError.hidden = true;

  if (code !== state.studentAccessKey) {
    els.studentLoginError.textContent = "Clave estudiantil incorrecta.";
    els.studentLoginError.hidden = false;
    return;
  }
  if (!loginIdentity) {
    els.studentLoginError.textContent = "RUT o correo invalido. Usa 20007580-3 o 20007580-3@cuentos.cl.";
    els.studentLoginError.hidden = false;
    return;
  }
  if (!state.firebase) {
    els.studentLoginError.textContent = "No hay conexion con el servicio de acceso. Intenta nuevamente en unos minutos.";
    els.studentLoginError.hidden = false;
    return;
  }

  submitBtn.textContent = "Iniciando sesion...";
  submitBtn.disabled = true;
  const { email, normalizedRut } = loginIdentity;
  try {
    if (els.nameDialog?.open) els.nameDialog.close();
    setAppLoader({
      title: "Buscando tu carnet",
      text: "Cargando cuentos, nivel, títulos y recompensas...",
      progress: 38
    });
    const userData = await signInRegisteredProfile(email, code, "student");
    if (!userData) {
      hideAppLoader({ title: "No se pudo ingresar", text: "Revisa tus datos e intenta nuevamente.", delay: 120, minVisible: 0 });
      window.setTimeout(() => els.nameDialog?.showModal(), 220);
      els.studentLoginError.textContent = "Tu RUT no esta registrado en el curso o el perfil esta deshabilitado.";
      els.studentLoginError.hidden = false;
      return;
    }
    setSessionFromProfile(userData, email, normalizedRut);
    persistSession();
    await applyUserSession();
    els.nameDialog.close();
    hideAppLoader({ title: "Bienvenido al Club", text: "Tu aventura ya está lista.", delay: 360 });
  } catch (error) {
    console.error("No se pudo iniciar la sesion estudiantil.", error);
    hideAppLoader({ title: "No se pudo ingresar", text: "Revisa la conexión o intenta nuevamente.", delay: 120, minVisible: 0 });
    window.setTimeout(() => els.nameDialog?.showModal(), 220);
    els.studentLoginError.textContent = "No fue posible validar tus credenciales o tu perfil.";
    els.studentLoginError.hidden = false;
  } finally {
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }
}

async function handleDocenteLogin(event) {
  event.preventDefault();
  const submitBtn = event.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  const code = els.docenteCodeInput.value.trim();
  const rawInput = els.docenteRutInput.value.trim().toLowerCase();
  const normalizedRut = normalizeRut(rawInput);
  els.docenteLoginError.hidden = true;

  if (code !== state.docenteAccessKey) {
    els.docenteLoginError.textContent = "Clave docente incorrecta.";
    els.docenteLoginError.hidden = false;
    return;
  }
  if (!rawInput.endsWith("@docentes.cl") || !normalizedRut) {
    els.docenteLoginError.textContent = "Ingresa un RUT valido terminado en @docentes.cl.";
    els.docenteLoginError.hidden = false;
    return;
  }
  if (!state.firebase) {
    els.docenteLoginError.textContent = "No hay conexion con el servicio de acceso. Intenta nuevamente en unos minutos.";
    els.docenteLoginError.hidden = false;
    return;
  }

  submitBtn.textContent = "Iniciando sesion...";
  submitBtn.disabled = true;
  const email = `${normalizedRut}@docentes.cl`;
  try {
    if (els.nameDialog?.open) els.nameDialog.close();
    setAppLoader({
      title: "Abriendo panel docente",
      text: "Cargando cursos, estudiantes y biblioteca...",
      progress: 40
    });
    const userData = await signInRegisteredProfile(email, code, "staff");
    if (!userData) {
      hideAppLoader({ title: "No se pudo ingresar", text: "Revisa tus datos e intenta nuevamente.", delay: 120, minVisible: 0 });
      window.setTimeout(() => els.nameDialog?.showModal(), 220);
      els.docenteLoginError.textContent = "Este docente no esta registrado o su perfil esta deshabilitado.";
      els.docenteLoginError.hidden = false;
      return;
    }
    setSessionFromProfile(userData, email, normalizedRut);
    persistSession();
    await applyUserSession();
    els.nameDialog.close();
    hideAppLoader({ title: "Panel listo", text: "Tus cursos ya están preparados.", delay: 360 });
  } catch (error) {
    console.error("No se pudo iniciar la sesion docente.", error);
    hideAppLoader({ title: "No se pudo ingresar", text: "Revisa la conexión o intenta nuevamente.", delay: 120, minVisible: 0 });
    window.setTimeout(() => els.nameDialog?.showModal(), 220);
    els.docenteLoginError.textContent = "No fue posible validar tus credenciales o tu perfil.";
    els.docenteLoginError.hidden = false;
  } finally {
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }
}

function resetInterfaceAfterLogout() {
  document.body.classList.remove("theme-blue");
  localStorage.removeItem("app_theme");
  localStorage.removeItem("app_theme_last_change");
  document.querySelector(".theme-switcher")?.removeAttribute("open");
  els.loginFormEstudiante?.reset();
  els.loginFormDocente?.reset();
  if (els.studentLoginError) els.studentLoginError.hidden = true;
  if (els.docenteLoginError) els.docenteLoginError.hidden = true;
  document.querySelectorAll(".reward-celebration, .pergamin-toast, .character-saved-toast").forEach(element => element.remove());
  window.__rewardCelebrationQueue = [];
  document.querySelectorAll("dialog[open]").forEach(dialog => {
    if (dialog !== els.nameDialog) dialog.close();
  });
  document.querySelectorAll(".oracle-modal, #forgeModal, #forgeDetailsModal").forEach(modal => modal.setAttribute("hidden", "true"));
  applyRewardPageBackground(getEmptyStudentStats());
  applyWritingDeskTheme(getEmptyStudentStats());
  state.storeCategory = "all";
  updateThemeUI();
}

async function handleLogout() {
  els.logoutBtn.hidden = true;
  renderUserSummary();
  if (typeof state.unsubscribeStories === "function") state.unsubscribeStories();
  if (typeof state.unsubscribeCourseChat === "function") state.unsubscribeCourseChat();
  if (typeof state.unsubscribePresence === "function") state.unsubscribePresence();
  if (state.presenceTimer) clearInterval(state.presenceTimer);
  clearPersistedSession();
  if (state.firebase) {
    try {
      await state.firebase.authModule.signOut(state.firebase.auth);
    } catch (error) {
      console.info("No se pudo cerrar la sesion remota, pero se limpiara la interfaz local.", error);
    }
  }
  
  state.role = "";
  state.name = "";
  state.rut = "";
  state.email = "";
  state.course = "";
  state.assignedCourses = [];
  state.activeChatCourse = "";
  state.staffCollaborators = [];
  state.studentStats = null;
  state.teacherStorePreview = null;
  state.unsubscribeStories = null;
  state.unsubscribeCourseChat = null;
  state.courseChatMessages = [];
  state.unsubscribePresence = null;
  state.presenceTimer = null;
  state.drafts = [];
  renderUserSummary();
  
  clearForm();
  resetInterfaceAfterLogout();
  
  els.docenteTab.setAttribute("hidden", "true");
  els.storyDialog.close();
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}#crear`);
  window.location.reload();
}

function persistSession() {
  sessionStorage.setItem("story_user_role", state.role);
  sessionStorage.setItem("story_user_name", state.name);
  sessionStorage.setItem("story_user_rut", state.rut);
  sessionStorage.setItem("story_user_email", state.email);
  sessionStorage.setItem("story_user_course", state.course || "");
  sessionStorage.setItem("story_user_assigned_courses", JSON.stringify(state.assignedCourses || []));
}

async function applyUserSession() {
  els.logoutBtn.hidden = false;
  renderUserSummary();
  if (!hasStaffPermissions()) state.teacherStorePreview = null;
  listenForStories();
  listenForCourseChat();
  startPresence();
  if (hasStaffPermissions()) {
    await loadStudentsList().then(() => {
      if (hasAdminPermissions()) loadStaffCollaborators();
    });
    await loadSpellReviewLogs();
    loadAdminActionLog();
    await loadAdminCollections();
    applyWritingDeskTheme(getTeacherStorePreviewStats());
    if (["", "#crear"].includes(location.hash)) {
      showView("docente");
    }
  } else {
    applyWritingDeskTheme(getEmptyStudentStats());
    if (["#docente", "#revision", "#estudiantes", "#historial", "#importar"].includes(location.hash)) {
      showView("crear");
    }
    setAppLoader({
      title: "Preparando tu carnet",
      text: "Cargando progreso, títulos, pergaminos y recompensas...",
      progress: 82
    });
    await loadPublicCollections();
    await loadStudentStats();
    renderStudentAchievementProfile();
    if (resolveRoute(location.hash.replace("#", "") || "crear").view === "mi-nivel") {
      renderMiNivel();
    }
  }
  const roleLabel = hasStaffPermissions() ? (hasAdminPermissions() ? "Administrador" : "Docente") : "Estudiante";
  els.welcomeLine.textContent = `Hola, ${state.name} (${roleLabel})`;
  renderUserSummary();
  updateRoleVisibility();
  updateCourseSummary();
  renderStories();
  renderMyCuentos();
  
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
    const queryUser = getCurrentQueryUser();
    const queryTargets = modularResources.userQueries?.getUsersQueryForUser
      ? modularResources.userQueries.getUsersQueryForUser(firestore, db, queryUser)
      : [firestore.collection(db, "users")];
    const users = await getDocsFromQueryTargets(firestore, queryTargets, doc => ({ id: doc.id, ...doc.data() }));
    const allowedCourses = normalizeAssignedCourses(state.assignedCourses || []);

    state.allStudents = users
      .filter(data => getCanonicalRole(data.role) === "student")
      .filter(data => hasAdminPermissions()
        || !hasStaffPermissions()
        || allowedCourses.includes(cleanDisplayText(data.courseId || data.course || data.curso || "").trim()))
      .map(data => normalizeStudentRecord(data));
    
    state.allStudents.sort((a, b) => a.name.localeCompare(b.name));
    
    renderStudentsTable();
    updateCourseSummary();
    populateDeleteCourseSelect();
    populateLibraryCourseFilter();
    renderNotifications();
  } catch (error) {
    console.error("Error cargando la lista de estudiantes:", error);
    els.studentsTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center" style="color: red;">No se pudo conectar con Firestore. Revisa tu conexión o intenta nuevamente.</td>
      </tr>
    `;
  }
}

async function loadSpellReviewLogs() {
  state.spellReviewLogs = [];
  if (!state.firebase || !hasStaffPermissions()) {
    renderSpellingMistakesDashboard(getSelectedCourse());
    return;
  }
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  try {
    const logsRef = firestore.collection(db, "spellReviewLogs");
    const queryTargets = [];
    if (hasAdminPermissions()) {
      queryTargets.push(firestore.query(logsRef, firestore.orderBy("createdAt", "desc")));
    } else {
      const courses = normalizeAssignedCourses(state.assignedCourses || []);
      courses.forEach(course => {
        queryTargets.push(firestore.query(logsRef, firestore.where("courseId", "==", course), firestore.orderBy("createdAt", "desc")));
      });
    }
    const logs = await getDocsFromQueryTargets(firestore, queryTargets, doc => ({ id: doc.id, ...doc.data() }));
    state.spellReviewLogs = dedupeRecordsById(logs).slice(0, 500);
  } catch (error) {
    console.info("No se pudieron cargar registros ortográficos.", error);
    state.spellReviewLogs = [];
  }
  renderSpellingMistakesDashboard(getSelectedCourse());
}

function renderStudentsTable() {
  els.studentsTableBody.innerHTML = "";
  
  if (!state.allStudents || state.allStudents.length === 0) {
    els.studentsTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center">No hay estudiantes registrados en este curso. Importa una lista para comenzar.</td>
      </tr>
    `;
    return;
  }
  
  const filterColegio = els.filterColegio?.value || "Todos";
  const filterNivel = els.filterNivel.value;
  const filterLetra = els.filterLetra.value;
  const search = (els.studentSearchInput?.value || "").trim().toLowerCase();
  const statusFilter = els.studentStatusFilter?.value || "Todos";
  const sortMode = els.studentSortSelect?.value || "name";
  updateCourseSummary();
  
  const filteredStudents = state.allStudents.filter(student => {
    const courseIdentity = getCourseIdentity(student);
    const status = student.status || "Activo";
    const haystack = `${student.name || ""} ${student.rut || ""} ${student.email || ""}`.toLowerCase();
    const matchesSchool = filterColegio === "Todos" || courseIdentity.schoolCode === filterColegio;
    const matchesNivel = filterNivel === "Todos" || courseIdentity.level === filterNivel;
    const matchesLetra = filterLetra === "Todas" || courseIdentity.letter === filterLetra;
    
    return matchesSchool
      && matchesNivel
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
        <td colspan="7" class="text-center">No hay estudiantes que coincidan con los filtros seleccionados.</td>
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
      <td>${formatCourseLabel(student)}</td>
      <td><span class="student-status-badge">${status}</span></td>
      <td>${formatStoryDate(student.registeredAt || student.createdAt)}</td>
      <td>
        <button class="secondary-button compact-button" type="button" onclick="viewStudentDetails('${student.email}')">Perfil</button>
        <button class="btn btn-sm btn-danger danger-btn student-risk-action" onclick="deleteStudent('${student.email}')">Desactivar</button>
      </td>
    `;
    els.studentsTableBody.appendChild(tr);
  });
}

function normalizeStudentRecord(data) {
  const courseIdentity = getCourseIdentity(data);
  return {
    ...data,
    name: cleanDisplayText(data.name || data.nombre || ""),
    curso: cleanDisplayText(data.curso || data.course || ""),
    course: cleanDisplayText(data.course || data.curso || ""),
    schoolCode: courseIdentity.schoolCode,
    school: courseIdentity.schoolCode,
    colegio: courseIdentity.schoolCode,
    courseLevel: courseIdentity.level,
    nivel: courseIdentity.level,
    courseLetter: courseIdentity.letter,
    letra: courseIdentity.letter,
    status: cleanDisplayText(data.status || "Activo"),
    registeredAt: data.registeredAt?.toDate ? data.registeredAt.toDate().toISOString() : data.registeredAt,
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt
  };
}

function getCourseIdentity(source = {}) {
  const rawCourse = cleanDisplayText(typeof source === "string" ? source : (source.course || source.curso || "")).trim().toUpperCase();
  const explicitSchool = cleanDisplayText(typeof source === "string" ? "" : (source.schoolCode || source.school || source.colegio || "")).trim().toUpperCase();
  const explicitLevel = cleanDisplayText(typeof source === "string" ? "" : (source.courseLevel || source.level || source.nivel || "")).trim();
  const explicitLetter = cleanDisplayText(typeof source === "string" ? "" : (source.courseLetter || source.letter || source.letra || "")).trim().toUpperCase();
  const match = rawCourse.match(/^(?:(JP|TCO)[\s·-]+)?([1-8])°?\s*([A-C])$/i);
  return {
    course: rawCourse,
    schoolCode: explicitSchool || match?.[1]?.toUpperCase() || "",
    level: explicitLevel || match?.[2] || "",
    letter: explicitLetter || match?.[3]?.toUpperCase() || ""
  };
}

function buildCourseCode(schoolCode, level, letter) {
  const school = cleanDisplayText(schoolCode).trim().toUpperCase();
  const normalizedLevel = cleanDisplayText(level).trim();
  const normalizedLetter = cleanDisplayText(letter).trim().toUpperCase();
  return school && normalizedLevel && normalizedLetter ? `${school}-${normalizedLevel}${normalizedLetter}` : "";
}

function formatCourseLabel(source = {}) {
  const course = getCourseIdentity(source);
  if (course.schoolCode && course.level && course.letter) return `${course.schoolCode} · ${course.level}°${course.letter}`;
  if (course.level && course.letter) return `${course.level}°${course.letter}`;
  return course.course || "-";
}

function getSelectedImportCourse() {
  const schoolCode = els.cursoColegio?.value || "";
  const level = els.cursoNivel?.value || "";
  const letter = els.cursoLetra?.value || "";
  const course = buildCourseCode(schoolCode, level, letter);
  return { schoolCode, level, letter, course, label: course ? formatCourseLabel({ schoolCode, courseLevel: level, courseLetter: letter, course }) : "" };
}

function updateCourseSummary() {
  if (!els.activeCourseLabel) return;
  const selectedSchool = els.cursoColegio?.value || "";
  const selectedNivel = els.cursoNivel?.value || "";
  const selectedLetra = els.cursoLetra?.value || "";
  const filterNivel = els.filterNivel?.value || "Todos";
  const filterLetra = els.filterLetra?.value || "Todas";
  const courseLabel = buildCourseCode(selectedSchool, selectedNivel, selectedLetra);
  const courseDisplay = courseLabel ? formatCourseLabel({ schoolCode: selectedSchool, courseLevel: selectedNivel, courseLetter: selectedLetra, course: courseLabel }) : "";
  const activeFilter = `${filterNivel !== "Todos" ? filterNivel : ""}${filterLetra !== "Todas" ? filterLetra : ""}`;
  const visibleStudents = (state.allStudents || []).filter(student => {
    const identity = getCourseIdentity(student);
    const filterSchool = els.filterColegio?.value || "Todos";
    const matchesSchool = courseLabel ? identity.schoolCode === selectedSchool : (filterSchool === "Todos" || identity.schoolCode === filterSchool);
    const matchesNivel = courseLabel ? identity.level === selectedNivel : (filterNivel === "Todos" || identity.level === filterNivel);
    const matchesLetra = courseLabel ? identity.letter === selectedLetra : (filterLetra === "Todas" || identity.letter === filterLetra);
    return matchesSchool && matchesNivel && matchesLetra;
  });
  const selectedSummary = selectedNivel && selectedLetra ? getLastImportSummary(courseLabel) : null;
  els.activeCourseLabel.textContent = courseLabel ? `Curso activo: ${courseDisplay}` : "Vista general de todos los cursos";
  els.activeLevelLetter.textContent = courseDisplay || activeFilter || "Todos";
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
  return getSelectedImportCourse().course;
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
  els.metricParticipation.title = `Participación = ${participatingStudents.length} estudiantes con al menos un cuento / ${students.length} estudiantes registrados.`;
  renderAnalyticsList(els.recentStoriesList, recent.map(story => `${cleanDisplayText(story.title || "Sin título")} — ${cleanDisplayText(story.author || "Anónimo")} — ${cleanDisplayText(story.course || story.curso || "Sin curso")}`), "Selecciona un curso para visualizar actividad reciente.");
  renderAnalyticsList(els.inactiveStudentsList, inactive.slice(0, 5).map(student => `${cleanDisplayText(student.name)} — ${cleanDisplayText(student.curso || "Sin curso")}`), "No hay estudiantes sin participación en este curso.");
  renderWeeklyProgress(published);
  renderStudentTracking(students, stories);
  renderSpellingMistakesDashboard(course);
  scheduleDisplayTextRepair(document.querySelector(".teacher-analytics-panel") || document.body);
}

function getSpellLogCourse(log = {}) {
  return cleanDisplayText(log.courseId || log.course || log.curso || "").trim();
}

function getSpellLogMistakes(log = {}) {
  const items = Array.isArray(log.mistakes) ? log.mistakes : [];
  return items
    .map(item => ({
      word: cleanDisplayText(item.word || item.original || "").trim(),
      suggestion: cleanDisplayText(item.suggestion || item.replacement || "").trim(),
      category: cleanDisplayText(item.category || item.ruleCategory || "Ortografía").trim() || "Ortografía"
    }))
    .filter(item => item.word);
}

function renderSpellingMistakesDashboard(course = "") {
  const container = els.spellingMistakesSummary || document.getElementById("spellingMistakesSummary");
  if (!container) return;
  const selectedCourse = cleanDisplayText(course || "").trim();
  const logs = (state.spellReviewLogs || []).filter(log => !selectedCourse || getSpellLogCourse(log) === selectedCourse);
  const mistakeMap = new Map();
  logs.forEach(log => {
    getSpellLogMistakes(log).forEach(item => {
      const key = item.word.toLocaleLowerCase("es-CL");
      const current = mistakeMap.get(key) || { ...item, count: 0, students: new Set() };
      current.count += 1;
      if (log.studentEmail || log.studentName) current.students.add(log.studentEmail || log.studentName);
      if (!current.suggestion && item.suggestion) current.suggestion = item.suggestion;
      mistakeMap.set(key, current);
    });
  });
  const rows = [...mistakeMap.values()]
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word, "es"))
    .slice(0, 8);
  if (!rows.length) {
    container.innerHTML = `<p class="muted-small">Aún no hay faltas registradas${selectedCourse ? ` para ${escapeDisplayText(formatCourseLabel(selectedCourse))}` : ""}.</p>`;
    return;
  }
  container.innerHTML = rows.map(row => `
    <article class="spelling-mistake-row">
      <strong>${escapeDisplayText(row.word)}</strong>
      <span>${row.count} vez${row.count === 1 ? "" : "es"} · ${row.students.size || 1} estudiante${(row.students.size || 1) === 1 ? "" : "s"}</span>
      <small>${row.suggestion ? `Sugerencia frecuente: ${escapeDisplayText(row.suggestion)}` : escapeDisplayText(row.category)}</small>
    </article>
  `).join("");
}

function getDashboardStoryDate(story = {}) {
  const rawDate = story.publishedAt || story.createdAt || story.updatedAt;
  if (rawDate?.toDate) return rawDate.toDate();
  const date = new Date(rawDate || "");
  return Number.isNaN(date.getTime()) ? null : date;
}

function renderWeeklyProgress(publishedStories = []) {
  const chart = document.getElementById("weeklyProgressChart");
  const labels = document.getElementById("weeklyProgressLabels");
  const summary = chart?.previousElementSibling;
  if (!chart || !labels) return;
  const currentWeekStart = new Date();
  currentWeekStart.setHours(0, 0, 0, 0);
  currentWeekStart.setDate(currentWeekStart.getDate() - ((currentWeekStart.getDay() + 6) % 7));
  const weeks = Array.from({ length: 4 }, (_, index) => {
    const start = new Date(currentWeekStart);
    start.setDate(start.getDate() - (3 - index) * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return { start, end, count: 0 };
  });
  publishedStories.forEach(story => {
    const date = getDashboardStoryDate(story);
    if (!date) return;
    const bucket = weeks.find(week => date >= week.start && date < week.end);
    if (bucket) bucket.count += 1;
  });
  const maxCount = Math.max(1, ...weeks.map(week => week.count));
  chart.innerHTML = weeks.map(week => {
    const height = week.count ? Math.max(12, Math.round((week.count / maxCount) * 120)) : 2;
    return `<div class="weekly-bar-container" title="${week.count} cuento${week.count === 1 ? "" : "s"}">
      <div class="weekly-bar${week.count ? " has-data" : ""}" style="height:${height}px"><span class="weekly-bar-val">${week.count}</span></div>
    </div>`;
  }).join("");
  const dateFormat = new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "short" });
  labels.innerHTML = weeks.map(week => {
    const lastDay = new Date(week.end);
    lastDay.setDate(lastDay.getDate() - 1);
    return `<span>${dateFormat.format(week.start)}<small>– ${dateFormat.format(lastDay)}</small></span>`;
  }).join("");
  const recentTotal = weeks.reduce((sum, week) => sum + week.count, 0);
  if (summary) summary.textContent = `${recentTotal} de ${publishedStories.length} cuentos publicados corresponden a las últimas 4 semanas.`;
}

function getDashboardIdentityKeys(record = {}) {
  return [record.email, record.authorEmail, record.authorId, record.rut, record.name, record.author]
    .filter(Boolean)
    .map(value => String(value).trim().toLocaleLowerCase("es-CL"));
}

function renderStudentTracking(students = [], stories = []) {
  const body = document.getElementById("studentTrackingBody");
  if (!body) return;
  const publishedStories = stories.filter(story => ["published", "approved"].includes(story.status || "published"));
  const rows = students.map(student => {
    const keys = getDashboardIdentityKeys(student);
    const authored = publishedStories.filter(story => getDashboardIdentityKeys(story).some(key => keys.includes(key)));
    return createStudentTrackingRow(student, authored);
  });
  publishedStories.forEach(story => {
    const storyKeys = getDashboardIdentityKeys(story);
    const registered = students.some(student => getDashboardIdentityKeys(student).some(key => storyKeys.includes(key)));
    if (registered || !storyKeys.length) return;
    const authored = publishedStories.filter(item => getDashboardIdentityKeys(item).some(key => storyKeys.includes(key)));
    rows.push(createStudentTrackingRow({ name: story.author || story.authorEmail || "Autor sin registro", curso: story.course || story.curso || "" }, authored));
  });
  const uniqueRows = [...new Map(rows.map(row => [`${row.name.toLowerCase()}|${row.course.toLowerCase()}`, row])).values()];
  const priority = { "Destacado": 0, "Necesita apoyo": 1, "En progreso": 2, "Sin cuentos": 3 };
  uniqueRows.sort((a, b) => (priority[a.status] - priority[b.status]) || b.storyCount - a.storyCount || a.name.localeCompare(b.name, "es"));
  if (!uniqueRows.length) {
    body.innerHTML = `<tr><td colspan="3" class="tracking-empty-cell">No hay estudiantes ni autores para el curso seleccionado.</td></tr>`;
    return;
  }
  body.innerHTML = uniqueRows.slice(0, 12).map(row => `
    <tr>
      <td><strong>${escapeDisplayText(row.name)}</strong><small>${row.storyCount} cuento${row.storyCount === 1 ? "" : "s"}${row.course ? ` · ${escapeDisplayText(formatCourseLabel(row.course))}` : ""}</small></td>
      <td>${row.voteCount ? `${row.average.toFixed(1)} ★` : "Sin votos"}</td>
      <td><span class="tracking-status tracking-${row.statusKey}">${row.status}</span></td>
    </tr>`).join("");
}

function createStudentTrackingRow(student, authoredStories) {
  const voteCount = authoredStories.reduce((sum, story) => sum + Number(story.ratingCount || 0), 0);
  const ratingSum = authoredStories.reduce((sum, story) => sum + Number(story.ratingSum || 0), 0);
  const average = voteCount ? ratingSum / voteCount : 0;
  let status = "En progreso";
  let statusKey = "progress";
  if (!authoredStories.length) {
    status = "Sin cuentos";
    statusKey = "empty";
  } else if ((voteCount >= 3 && average >= 4) || authoredStories.length >= 5) {
    status = "Destacado";
    statusKey = "featured";
  } else if (voteCount >= 2 && average < 3) {
    status = "Necesita apoyo";
    statusKey = "support";
  }
  return {
    name: cleanDisplayText(student.name || student.author || student.email || "Estudiante sin nombre"),
    course: cleanDisplayText(student.curso || student.course || ""),
    storyCount: authoredStories.length,
    voteCount,
    average,
    status,
    statusKey
  };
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
    console.info("No se pudieron cargar desafíos o títulos.", error);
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
    title: cleanDisplayText(data.title || "Borrador sin título"),
    body: cleanDisplayText(data.body || ""),
      author: cleanDisplayText(data.author || data.authorName || ownerEmail || "Sin autor"),
      authorId: data.authorId || ownerEmail,
      authorEmail: data.authorEmail || ownerEmail,
      authorEquippedFrame: data.authorEquippedFrame || "",
      authorEquippedTitleEffect: data.authorEquippedTitleEffect || "",
      course: cleanDisplayText(data.course || data.curso || ""),
    status: "draft",
    createdAt: data.createdAt || updatedAt,
    updatedAt,
    oracleResults: Array.isArray(data.oracleResults) ? data.oracleResults : [],
    oracleQuestion: cleanDisplayText(data.oracleQuestion || ""),
    characterForges: normalizeCharacterForges(data.characterForges, data.characterForge),
    ratingSum: 0,
    ratingCount: 0,
    ratingEvents: [],
    comments: [],
    isAdminDraftRecord: true
  };
}

function normalizeAdminDoc(id, data) {
  return {
    ...data,
    id,
    title: cleanDisplayText(data.title || ""),
    name: cleanDisplayText(data.name || ""),
    description: cleanDisplayText(data.description || ""),
    keyword: cleanDisplayText(data.keyword || ""),
    suggestedCharacter: cleanDisplayText(data.suggestedCharacter || ""),
    suggestedPlace: cleanDisplayText(data.suggestedPlace || ""),
    suggestedObject: cleanDisplayText(data.suggestedObject || ""),
    specialCondition: cleanDisplayText(data.specialCondition || ""),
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
  const milestoneNames = {
    stories_published: ["Chispa de Tinta", "Caminante entre Mundos", "Pluma en Marcha", "Cazador de Aventuras", "Fundador del Estante Secreto", "Narrador sin Pausa", "Cartógrafo de Travesías", "Pluma Incansable", "Guardián de los Nueve Portales", "Decano del Tintero", "Abridor de Puertas Imposibles", "Tejedor del Reloj de Historias", "Cronista de la Luna Trece", "Cartógrafo de Reinos Perdidos", "Voz de las Grandes Aventuras", "Arquitecto de Finales", "Navegante de Mundos Lejanos", "Alquimista de Relatos", "Centinela de Leyendas", "Señor de la Biblioteca Infinita"],
    oracle_uses: ["Susurro del Azar", "Oído del Destino", "Lector de Presagios", "Intérprete de Señales", "Caminante del Destino", "Guardián de Revelaciones", "Vidente de los Siete Velos", "Cartógrafo de Caminos", "Ojo de las Nueve Visiones", "Portador de la Rueda del Destino", "Custodio de Señales Perdidas", "Descifrador de Misterios", "Oráculo de las Trece Respuestas", "Heraldo de los Presagios", "Maestro del Oráculo", "Vidente de Cristal", "Navegante de Destinos", "Voz de las Respuestas Ocultas", "Guardián del Último Signo", "Oráculo Legendario"],
    votes_received: ["Eco Inaugural", "Voz que Encuentra Lector", "Despertar del Público", "Coro de Primeras Voces", "Autor que Deja Huella", "Eco entre Pupitres", "Pluma Aplaudida", "Círculo de Opiniones", "Historia que Resuena", "Ovación de Tinta", "Favor de los Lectores", "Consejo de Doce Voces", "Relato en Boca de Todos", "Cronista Celebrado", "Favorito del Curso", "Imán de Lectores", "Voz del Aula", "Autor de los Grandes Aplausos", "Leyenda entre Lectores", "Historia Inolvidable"],
    characters_forged: ["Chispa de Identidad", "Forjador de Dualidades", "Director del Trío Imposible", "Arquitecto de Identidades", "Capitán de la Compañía Fantástica", "Tejedor de Destinos", "Guardián del Reparto", "Convocador de Protagonistas", "Cronista de Nueve Leyendas", "Forjador de Identidades", "Custodio de Alter Egos", "Maestro de Destinos", "Creador de Leyendas Vivientes", "Escultor de Almas de Papel", "Director del Gran Elenco", "Guardián de Vidas Imaginarias", "Arquitecto de Identidades Secretas", "Tejedor de Destinos Épicos", "Cronista de Leyendas Errantes", "Gran Forjador de Almas"],
    heroes_forged: ["Chispa Heroica", "Forjador de Compañeros", "Capitán del Trío Valiente", "Guardián de la Liga", "Comandante del Escuadrón", "Protector de los Seis Reinos", "Heraldo de los Valientes", "Custodio de Guardianes", "Mentor de Campeones", "Guardián de Héroes"],
    villains_forged: ["Primera Sombra", "Arquitecto del Dúo Oscuro", "Señor del Trío Malvado", "Heraldo de las Amenazas", "Consejero del Caos", "Maestro de Conspiradores", "Guardián de las Siete Sombras", "Invocador de Amenazas", "Cronista de Rivales", "Maestro del Caos"],
    comments_made: ["Voz Amable", "Puente de Palabras", "Compañero de Lectura", "Sembrador de Opiniones", "Cronista Solidario", "Eco Respetuoso", "Guardián del Diálogo", "Tejedor de Conversaciones", "Lector que Inspira", "Embajador de Comentarios", "Faro de Retroalimentación", "Consejero de Historias", "Maestro de la Escucha", "Voz Constructiva", "Mentor entre Lectores", "Arquitecto del Diálogo", "Sabio de la Biblioteca", "Inspirador de Autores", "Guardián de las Buenas Palabras", "Leyenda del Diálogo"],
    store_purchases: ["Primer Tesoro", "Cazador de Recompensas", "Coleccionista Curioso", "Explorador de la Tienda", "Guardián del Inventario", "Maestro del Trueque", "Curador de Maravillas", "Coleccionista Épico", "Magnate de la Biblioteca", "Señor del Tesoro del Club"],
    pergamins_spent: ["Aprendiz del Pergamino", "Inversor de Historias", "Mercader de Tinta", "Mecenas Creativo", "Guardián del Intercambio", "Maestro de la Bolsa Mágica", "Gran Inversor del Club", "Príncipe de los Pergaminos", "Magnate de la Imaginación", "Emperador del Tesoro Narrativo"],
    pergamins_saved: ["Ahorrador de Tinta", "Custodio del Primer Cofre", "Guardián de Pergaminos", "Cofre de la Imaginación", "Tesorero del Club", "Banquero de Aventuras", "Guardián del Gran Cofre", "Maestro del Ahorro Mágico", "Señor de los Mil Pergaminos", "Leyenda del Tesoro Infinito"],
    comments_received: ["Primer Eco", "Historia que Despierta Voces", "Imán de Comentarios", "Relato Conversado", "Pluma que Provoca Ideas", "Eco en la Biblioteca", "Autor Escuchado", "Creador de Conversaciones", "Historia con Huella", "Centro del Diálogo", "Voz que Reúne Lectores", "Narrador que Inspira Respuestas", "Forjador de Opiniones", "Autor del Debate Amable", "Pluma que Une al Curso", "Maestro de Historias Comentadas", "Cronista de la Comunidad", "Imán de Buenas Palabras", "Leyenda Conversada", "Autor de Todas las Voces"],
    ratings_given: ["Primera Estrella Entregada", "Cazador de Talentos", "Aliado de la Pluma", "Guardián de las Estrellas", "Descubridor de Historias", "Jurado Amable", "Brújula de Lectores", "Impulsor de Autores", "Coleccionista de Estrellas", "Mentor del Estante", "Consejero de la Biblioteca", "Votante de Oro", "Explorador de Grandes Relatos", "Embajador de Estrellas", "Maestro del Reconocimiento", "Protector del Talento", "Sabio del Puntaje", "Guardián de Autores", "Leyenda del Buen Lector", "Gran Mecenas de Historias"]
  };
  const standardProgressionTargets = [1, 3, 5, 7, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 51, 54];
  const milestoneTargets = {
    pergamins_spent: [50, 100, 200, 300, 400, 500, 750, 1000, 1500, 2500],
    pergamins_saved: [25, 50, 100, 150, 200, 300, 500, 750, 1000, 1500]
  };
  const descriptions = {
    stories_published: count => `Publica ${count} cuento${count === 1 ? "" : "s"}.`,
    oracle_uses: count => `Utiliza el Or\u00e1culo ${count} ${count === 1 ? "vez" : "veces"}.`,
    votes_received: count => `Consigue ${count} voto${count === 1 ? "" : "s"} en tus cuentos.`,
    characters_forged: count => `Crea ${count} personaje${count === 1 ? "" : "s"} en H\u00e9roes y villanos.`,
    heroes_forged: count => `Forja ${count} h\u00e9roe${count === 1 ? "" : "s"}.`,
    villains_forged: count => `Forja ${count} villano${count === 1 ? "" : "s"}.`,
    comments_made: count => `Publica ${count} comentario${count === 1 ? "" : "s"}.`,
    store_purchases: count => `Adquiere ${count} recompensa${count === 1 ? "" : "s"} en la tienda.`,
    pergamins_spent: count => `Gasta ${count} Pergaminos en la tienda.`,
    pergamins_saved: count => `Reúne ${count} Pergaminos disponibles.`,
    comments_received: count => `Recibe ${count} comentario${count === 1 ? "" : "s"} en tus cuentos.`,
    ratings_given: count => `Puntúa ${count} cuento${count === 1 ? "" : "s"} de otros compañeros.`
  };
  const idPrefixes = {
    oracle_uses: "oracle",
    votes_received: "votes",
    stories_published: "publish",
    characters_forged: "characters",
    heroes_forged: "heroes",
    villains_forged: "villains",
    comments_made: "comments",
    store_purchases: "purchases",
    pergamins_spent: "spent",
    pergamins_saved: "saved",
    comments_received: "received-comments",
    ratings_given: "ratings-given"
  };
  const progressionChallenges = Object.entries(milestoneNames).flatMap(([type, names]) => names.map((title, index) => {
    const target = milestoneTargets[type]?.[index] || standardProgressionTargets[index] || index + 1;
    return [
      `default-challenge-${idPrefixes[type]}-${index + 1}`,
      title,
      descriptions[type](target),
      type,
      target,
      title,
      ""
    ];
  }));
  const keywordChallenges = [
    ["monstruo", "Historia monstruosa", "Cazador de Monstruos"],
    ["magia", "Toque de magia", "Narrador M\u00e1gico"],
    ["secreto", "El secreto escondido", "Guardi\u00e1n de Secretos"],
    ["amistad", "Pacto de amistad", "Tejedor de Amistades"],
    ["aventura", "Llamado a la aventura", "Esp\u00edritu Aventurero"],
    ["misterio", "Enigma por resolver", "Maestro del Misterio"],
    ["bosque", "Susurros del bosque", "Guardi\u00e1n del Bosque"],
    ["drag\u00f3n", "La huella del drag\u00f3n", "Cronista de Dragones"],
    ["futuro", "Ventana al futuro", "Viajero del Ma\u00f1ana"],
    ["planeta", "Misi\u00f3n planetaria", "Explorador Espacial"],
    ["tesoro", "Tras el tesoro", "Buscador de Tesoros"],
    ["sue\u00f1o", "El mundo de los sue\u00f1os", "Arquitecto de Sue\u00f1os"]
  ].map(([keyword, title, rewardTitle]) => [
    `default-challenge-keyword-${normalizeTextForChallenge(keyword)}`,
    title,
    `Crea una historia que use la palabra ${keyword}.`,
    "keyword",
    1,
    rewardTitle,
    keyword
  ]);
  const defaultChallenges = [...progressionChallenges, ...keywordChallenges].map(([id, title, description, type, target, rewardTitle, keyword]) => ({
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
  ["frame", "Marcos", "Haz que tus cuentos se reconozcan a primera vista con un marco que refleje tu estilo de autor."],
  ["background", "Fondos", "Transforma el ambiente del Club con un escenario visual que acompañe el mundo de tus historias."],
  ["desk_theme", "Mesa de escritura", "Cambia el color del lugar donde escribes y convierte cada nueva historia en una experiencia con tu propio estilo."],
  ["title_effect", "Insignias", "Deja tu sello al final del título con un emoji que te acompañará en tus cuentos publicados."],
  ["mascot", "Mascotas 3D", "Adopta un compañero animado que caminará, bailará y reaccionará contigo por todo el Club."],
  ["magic_book", "Libros Mágicos", "Lee tus cuentos en un espectacular libro interactivo 3D."]
];

const KENNEY_CUBE_PETS = [
  ["beaver", "Castor", "🦫"], ["bee", "Abejita", "🐝"],
  ["bunny", "Conejito", "🐰"], ["cat", "Gatito", "🐱"],
  ["caterpillar", "Oruguita", "🐛"], ["chick", "Pollito", "🐤"],
  ["cow", "Vaquita", "🐮"], ["crab", "Cangrejito", "🦀"],
  ["deer", "Ciervo", "🦌"], ["dog", "Perrito", "🐶"],
  ["elephant", "Elefantito", "🐘"], ["fish", "Pececito", "🐟"],
  ["fox", "Zorrito", "🦊"], ["giraffe", "Jirafita", "🦒"],
  ["hog", "Jabalí", "🐗"], ["koala", "Koala", "🐨"],
  ["lion", "Leoncito", "🦁"], ["monkey", "Monito", "🐵"],
  ["panda", "Panda", "🐼"], ["parrot", "Lorito", "🦜"],
  ["penguin", "Pingüino", "🐧"], ["pig", "Cerdito", "🐷"],
  ["polar", "Osito polar", "🐻‍❄️"], ["tiger", "Tigrecito", "🐯"]
];

const KENNEY_PET_REWARDS = KENNEY_CUBE_PETS.map(([slug, name, emoji]) => ({
  id: `mascota_${slug}`,
  name,
  category: "mascot",
  cost: 200,
  emoji,
  description: `${name} 3D interactivo: camina, corre, come, baila y responde con gestos.`,
  asset: `assets/cube-pets/previews/animal-${slug}.png`,
  modelAsset: `assets/cube-pets/models/animal-${slug}.glb`,
  is3D: true,
  isActive: true
}));

const MAGIC_BOOK_REWARDS = [
  { id: "libro_historico_sepia", name: "Histórico Sepia", category: "magic_book", cost: 0, emoji: "📜", description: "Un libro clásico, elegante y atemporal.", asset: "assets/libros-3d/libro_historico_sepia.html", isActive: true },
  { id: "libro_alto_contraste", name: "Alto Contraste", category: "magic_book", cost: 200, emoji: "🖤", description: "Ideal para una lectura clara y moderna.", asset: "assets/libros-3d/libro_alto_contraste.html", isActive: true },
  { id: "libro_cientifico_azul", name: "Científico Azul", category: "magic_book", cost: 200, emoji: "🔬", description: "Un libro diseñado para mentes curiosas.", asset: "assets/libros-3d/libro_cientifico_azul.html", isActive: true },
  { id: "libro_energia_naranja", name: "Energía Naranja", category: "magic_book", cost: 200, emoji: "🔥", description: "Colores vibrantes para aventuras dinámicas.", asset: "assets/libros-3d/libro_energia_naranja.html", isActive: true },
  { id: "libro_espacial_violeta", name: "Espacial Violeta", category: "magic_book", cost: 200, emoji: "🌌", description: "Para viajar a otras galaxias en cada página.", asset: "assets/libros-3d/libro_espacial_violeta.html", isActive: true },
  { id: "libro_minimalista_claro", name: "Minimalista Claro", category: "magic_book", cost: 200, emoji: "🤍", description: "Sencillo y sin distracciones.", asset: "assets/libros-3d/libro_minimalista_claro.html", isActive: true },
  { id: "libro_naturaleza_verde", name: "Naturaleza Verde", category: "magic_book", cost: 200, emoji: "🌿", description: "Para sentirte en medio de un bosque mágico.", asset: "assets/libros-3d/libro_naturaleza_verde.html", isActive: true },
  { id: "libro_pastel_infantil", name: "Pastel Infantil", category: "magic_book", cost: 200, emoji: "🦄", description: "Tonos suaves y soñadores.", asset: "assets/libros-3d/libro_pastel_infantil.html", isActive: true },
  { id: "libro_premium_morado", name: "Premium Morado", category: "magic_book", cost: 200, emoji: "🔮", description: "Un tomo majestuoso digno de la realeza.", asset: "assets/libros-3d/libro_premium_morado.html", isActive: true }
];

const CLUB_STORE_REWARDS = [
  { id: "marco_basico", name: "Marco básico de escritor", category: "frame", cost: 40, emoji: "✏️", description: "Un marco escolar para comenzar tu identidad de autor.", isActive: true },
  { id: "marco_azul_creativo", name: "Marco azul creativo", category: "frame", cost: 60, emoji: "💙", description: "Un marco brillante para ideas frescas.", isActive: true },
  { id: "marco_bosque_encantado", name: "Marco bosque encantado", category: "frame", cost: 80, emoji: "🌳", description: "Hojas, ramas y misterio para cuentos de aventura.", isActive: true },
  { id: "marco_monstruoso", name: "Marco monstruoso", category: "frame", cost: 100, emoji: "🧟", description: "Un marco especial para historias misteriosas.", requiredTitle: "Cazador de Monstruos", isActive: true },
  { id: "marco_oraculo", name: "Marco del Oráculo", category: "frame", cost: 120, emoji: "🔮", description: "Un marco para quienes invocan ideas del destino.", requiredTitle: "Aprendiz del Oráculo", isActive: true },
  { id: "marco_legendario_dorado", name: "Marco legendario dorado", category: "frame", cost: 200, emoji: "🏆", description: "Dorado, solemne y reservado para grandes trayectorias.", requiredTitle: "Leyenda de las Historias", isActive: true },
  { id: "marco_rojo_aventura", name: "Marco rojo aventura", category: "frame", cost: 70, emoji: "❤️", description: "Un borde enérgico para cuentos con acción y decisiones valientes.", isActive: true },
  { id: "marco_verde_menta", name: "Marco verde menta", category: "frame", cost: 75, emoji: "🌿", description: "Un marco fresco para relatos tranquilos, naturales y curiosos.", isActive: true },
  { id: "marco_lila_fantasia", name: "Marco lila fantasía", category: "frame", cost: 90, emoji: "💜", description: "Tonos suaves para historias mágicas, sueños y mundos secretos.", isActive: true },
  { id: "marco_coral_brillante", name: "Marco coral brillante", category: "frame", cost: 95, emoji: "🧡", description: "Un marco cálido para cuentos alegres, viajes y amistades.", isActive: true },
  { id: "marco_noche_estelar", name: "Marco noche estelar", category: "frame", cost: 150, emoji: "🌙", description: "Azules profundos para misterios, estrellas y finales inesperados.", requiredTitle: "Cazador de Monstruos", isActive: true },
  { id: "marco_tinta_clasica", name: "Marco tinta clásica", category: "frame", cost: 180, emoji: "🖋️", description: "Un marco elegante para autores constantes y cuentos pulidos.", requiredTitle: "Creador de Universos", isActive: true },
  { id: "fondo_cuaderno", name: "Fondo cuaderno clásico", category: "background", cost: 50, emoji: "📓", description: "Textura de cuaderno para escritores constantes.", isActive: true },
  { id: "fondo_biblioteca_magica", name: "Fondo biblioteca mágica", category: "background", cost: 80, emoji: "📚", description: "Estantes luminosos y ambiente de lectura.", isActive: true },
  { id: "fondo_castillo", name: "Fondo castillo misterioso", category: "background", cost: 110, emoji: "🏰", description: "Un escenario ideal para secretos y misiones.", isActive: true },
  { id: "fondo_galaxia", name: "Fondo galaxia narrativa", category: "background", cost: 140, emoji: "🌌", description: "Para autores que escriben universos enteros.", isActive: true },
  { id: "fondo_bosque_cuentos", name: "Fondo bosque de cuentos", category: "background", cost: 160, emoji: "🍃", description: "Un fondo profundo para relatos de naturaleza y magia.", isActive: true },
  { id: "fondo_mundo_legendario", name: "Fondo mundo legendario", category: "background", cost: 250, emoji: "🗺️", description: "Un mapa épico para perfiles memorables.", requiredTitle: "Creador de Universos", isActive: true },
  { id: "fondo_laboratorio_magico", name: "Fondo laboratorio mágico", category: "background", cost: 95, emoji: "🧪", description: "Un laboratorio luminoso para experimentos, hechizos e ideas curiosas.", isActive: true },
  { id: "fondo_pista_hotweels", name: "Fondo pista de Hotweels", category: "background", cost: 100, emoji: "🏎️", description: "Velocidad, curvas y energía para cuentos con carreras y desafíos.", isActive: true },
  { id: "fondo_mundo_barbie", name: "Fondo mundo Barbie", category: "background", cost: 105, emoji: "🎀", description: "Un mundo rosado y brillante para relatos de amistad, estilo y aventura.", isActive: true },
  { id: "fondo_escuela_futbol", name: "Fondo escuela de fútbol", category: "background", cost: 110, emoji: "⚽", description: "Cancha, equipo y entrenamiento para historias deportivas.", isActive: true },
  { id: "fondo_planeta_rotblox", name: "Fondo planeta de Rotblox", category: "background", cost: 115, emoji: "🧱", description: "Un planeta creativo para construir mundos, misiones y personajes.", isActive: true },
  { id: "fondo_mundo_minecraft", name: "Fondo mundo de Minecraft", category: "background", cost: 120, emoji: "⛏️", description: "Bloques, exploración y recursos para cuentos de construcción.", isActive: true },
  { id: "mesa_rosada", name: "Mesa rosada creativa", category: "desk_theme", cost: 60, emoji: "🌸", description: "Un escritorio alegre con tonos rosados para cuentos dulces y expresivos.", isActive: true },
  { id: "mesa_azul", name: "Mesa azul tranquila", category: "desk_theme", cost: 75, emoji: "💙", description: "Una mesa azul clara para escribir con calma y concentración.", isActive: true },
  { id: "mesa_verde", name: "Mesa verde natural", category: "desk_theme", cost: 90, emoji: "🌿", description: "Un ambiente verde para imaginar aventuras, jardines y viajes.", isActive: true },
  { id: "mesa_lila", name: "Mesa lila fantástica", category: "desk_theme", cost: 110, emoji: "💜", description: "Colores suaves para historias mágicas y personajes soñadores.", isActive: true },
  { id: "mesa_amarilla", name: "Mesa amarilla luminosa", category: "desk_theme", cost: 130, emoji: "☀️", description: "Una mesa brillante para escribir ideas con energía y humor.", isActive: true },
  { id: "mesa_coral", name: "Mesa coral aventurera", category: "desk_theme", cost: 160, emoji: "🧡", description: "Un escritorio cálido para relatos con acción, viajes y descubrimientos.", isActive: true },
  { id: "mesa_noche", name: "Mesa noche estrellada", category: "desk_theme", cost: 210, emoji: "🌙", description: "Un rincón nocturno para cuentos misteriosos y finales inesperados.", requiredTitle: "Cazador de Monstruos", isActive: true },
  { id: "mesa_oraculo", name: "Mesa del Oráculo", category: "desk_theme", cost: 260, emoji: "🔮", description: "Una mesa especial para escritores que buscan inspiración legendaria.", requiredTitle: "Aprendiz del Oráculo", isActive: true },
  { id: "efecto_brillo_suave", name: "Pluma de tinta dorada", category: "title_effect", cost: 90, emoji: "🖋️", description: "Agrega una pluma dorada al final de tu título equipado.", isActive: true },
  { id: "efecto_sombra_magica", name: "Balón sagrado", category: "title_effect", cost: 120, emoji: "⚽", description: "Agrega un balón sagrado al final de tu título equipado.", isActive: true },
  { id: "efecto_destello_animado", name: "Libro mágico", category: "title_effect", cost: 160, emoji: "📖", description: "Agrega un libro mágico al final de tu título equipado.", isActive: true },
  { id: "efecto_aura_oraculo", name: "Cristal del Oráculo", category: "title_effect", cost: 225, emoji: "🔮", description: "Agrega un cristal del Oráculo al final de tu título equipado.", requiredTitle: "Aprendiz del Oráculo", isActive: true },
  { id: "efecto_legendario", name: "Corona legendaria", category: "title_effect", cost: 350, emoji: "👑", description: "Agrega una corona legendaria al final de tu título equipado.", requiredTitle: "Leyenda de las Historias", isActive: true },
  { id: "insignia_luna_cuentos", name: "Luna de los cuentos", category: "title_effect", cost: 80, emoji: "🌙", description: "Agrega una luna de los cuentos al final de tu título equipado.", isActive: true },
  { id: "insignia_estrella_brillante", name: "Estrella brillante", category: "title_effect", cost: 105, emoji: "🌟", description: "Agrega una estrella brillante al final de tu título equipado.", isActive: true },
  { id: "insignia_brujula_aventurera", name: "Brújula aventurera", category: "title_effect", cost: 135, emoji: "🧭", description: "Agrega una brújula aventurera al final de tu título equipado.", isActive: true },
  { id: "insignia_pocion_ideas", name: "Poción de ideas", category: "title_effect", cost: 150, emoji: "🧪", description: "Agrega una poción de ideas al final de tu título equipado.", isActive: true },
  { id: "insignia_cohete_imaginario", name: "Cohete imaginario", category: "title_effect", cost: 190, emoji: "🚀", description: "Agrega un cohete imaginario al final de tu título equipado.", isActive: true },
  { id: "insignia_llave_secreta", name: "Llave secreta", category: "title_effect", cost: 240, emoji: "🗝️", description: "Agrega una llave secreta al final de tu título equipado.", requiredTitle: "Creador de Universos", isActive: true },
  { id: "insignia_trofeo_autor", name: "Trofeo de autor", category: "title_effect", cost: 300, emoji: "🏆", description: "Agrega un trofeo de autor al final de tu título equipado.", requiredTitle: "Leyenda de las Historias", isActive: true },
  ...KENNEY_PET_REWARDS,
  ...MAGIC_BOOK_REWARDS
];

const PERGAMIN_LIMITS = {
  read_story: 3,
  rate_story: 5,
  comment_story: 3,
  save_draft: 2,
  spell_check: 1,
  oracle_use: 3
};

function getKnownCourses() {
  const courses = new Set();
  (state.allStudents || []).forEach(student => {
    const course = cleanDisplayText(student.course || student.curso || "").trim();
    if (course) courses.add(course);
  });
  (state.stories || []).forEach(story => {
    const course = cleanDisplayText(story.course || story.curso || "").trim();
    if (course) courses.add(course);
  });
  (state.staffCollaborators || []).forEach(person => {
    normalizeAssignedCourses(person.assignedCourses).forEach(course => courses.add(course));
  });
  return [...courses].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
}

function populateDeleteCourseSelect(selectedCourse = "") {
  if (!els.deleteCourseSelect) return;
  const previous = selectedCourse || els.deleteCourseSelect.value || "";
  const courses = getKnownCourses();
  els.deleteCourseSelect.innerHTML = `<option value="">Seleccionar curso</option>${courses
    .map(course => `<option value="${escapeHtml(course)}">${escapeHtml(formatCourseLabel(course))}</option>`)
    .join("")}`;
  if (previous && courses.includes(previous)) {
    els.deleteCourseSelect.value = previous;
  }
  els.deleteCourseSelect.disabled = courses.length === 0;
}

function populateLibraryCourseFilter(selectedCourse = "") {
  if (!els.filterCourse) return;
  const previous = selectedCourse || els.filterCourse.value || "";
  const courses = getKnownCourses();
  els.filterCourse.innerHTML = `<option value="">Todos</option>${courses
    .map(course => `<option value="${escapeHtml(course)}">${escapeHtml(formatCourseLabel(course))}</option>`)
    .join("")}`;
  if (previous && courses.includes(previous)) {
    els.filterCourse.value = previous;
  }
  els.filterCourse.disabled = courses.length === 0;
}

function renderAdminCourses() {
  if (!els.adminCoursesGrid) return;
  populateDeleteCourseSelect();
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
    els.adminCoursesGrid.innerHTML = `<div class="empty-state"><strong>No hay cursos todavía.</strong><p>Importa estudiantes para crear cursos y empezar a ver participación.</p><button class="primary-button compact-button" type="button" onclick="showView('importar')">Ir a Importaciones</button></div>`;
    repairDisplayTextInElement(els.adminCoursesGrid);
    return;
  }
  els.adminCoursesGrid.innerHTML = rows.map(row => {
    const published = row.stories.filter(story => !story.deleted && ["published", "approved"].includes(story.status || "published")).length;
    const deleted = row.stories.filter(story => story.deleted || story.status === "deleted").length;
    const activeStudents = row.students.filter(student => student.active !== false && !student.disabled).length;
    const participation = row.students.length ? Math.round((new Set(row.stories.map(story => story.authorId || story.authorEmail || story.author)).size / row.students.length) * 100) : 0;
    const lastStory = row.stories.sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())[0];
    return `<article class="admin-data-card">
      <strong>${escapeHtml(formatCourseLabel(row.course))}</strong>
      <dl>
        <div><dt>Estudiantes</dt><dd>${row.students.length}</dd></div>
        <div><dt>Activos</dt><dd>${activeStudents}</dd></div>
        <div><dt>Cuentos publicados</dt><dd>${published}</dd></div>
        <div><dt>Eliminados</dt><dd>${deleted}</dd></div>
        <div><dt>Participación</dt><dd>${participation}%</dd></div>
        <div><dt>Última actividad</dt><dd>${lastStory ? formatStoryDate(lastStory.updatedAt || lastStory.createdAt) : "Sin actividad"}</dd></div>
      </dl>
      <div class="quick-actions-row">
        <button class="secondary-button compact-button" type="button" onclick="filterAdminCourse('${escapeHtml(row.course)}','students')">Ver estudiantes</button>
        <button class="secondary-button compact-button" type="button" onclick="filterAdminCourse('${escapeHtml(row.course)}','stories')">Ver cuentos</button>
      </div>
    </article>`;
  }).join("");
}

window.filterAdminCourse = function(course, target) {
  populateDeleteCourseSelect(course);
  if (target === "students") {
    const identity = getCourseIdentity(course);
    if (els.filterColegio) els.filterColegio.value = identity.schoolCode || "Todos";
    if (els.filterNivel) els.filterNivel.value = identity.level || "Todos";
    if (els.filterLetra) els.filterLetra.value = identity.letter || "Todas";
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
      reason: "Creación de desafío",
      votesCount: 0,
      averageRating: 0
    });
    els.challengeForm.reset();
    updateChallengeAutomationFields();
    await loadAdminCollections();
  } catch (error) {
    alert("No se pudo guardar el desafío.");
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
      reason: `Requiere ${requiredCompletedChallenges} desafíos`,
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
    : `<div class="empty-state"><strong>No hay desafíos activos.</strong><p>Crea un desafío para motivar nuevas historias.</p></div>`;
  els.titleRulesList.innerHTML = state.titleRules
    .sort((a, b) => Number(a.requiredCompletedChallenges) - Number(b.requiredCompletedChallenges))
    .map(rule => `<article class="admin-data-card title-rule-card">
      <strong>${Number(rule.requiredCompletedChallenges)} desafío${Number(rule.requiredCompletedChallenges) === 1 ? "" : "s"}</strong>
      <p class="title-gradient">${escapeHtml(rule.name)}</p>
      <span class="student-status-badge">${getAdminStatusLabel(rule.status)}</span>
    </article>`).join("");
}

function getChallengeTypeLabel(challenge = {}) {
  return ({
    keyword: "Palabra clave",
    oracle_uses: "Uso del Oraculo",
    votes_received: "Votos recibidos",
    stories_published: "Cuentos publicados",
    characters_forged: "Personajes forjados",
    heroes_forged: "Heroes forjados",
    villains_forged: "Villanos forjados",
    comments_made: "Comentarios publicados",
    store_purchases: "Compras realizadas",
    pergamins_spent: "Pergaminos gastados",
    pergamins_saved: "Pergaminos ahorrados",
    comments_received: "Comentarios recibidos",
    ratings_given: "Puntuaciones entregadas"
  }[challenge.type] || (challenge.isDefaultChallenge ? "Automatico" : "Consigna"));
}

const CHALLENGE_SECTIONS = [
  { id: "creative", title: "Trayectoria creativa", description: "Cuentos, palabras especiales y avance como autor.", types: ["stories_published", "keyword"] },
  { id: "inspiration", title: "Inspiración y personajes", description: "Oráculo, personajes, héroes y villanos.", types: ["oracle_uses", "characters_forged", "heroes_forged", "villains_forged"] },
  { id: "community", title: "Comunidad", description: "Votos, puntuaciones y comentarios dados o recibidos.", types: ["votes_received", "comments_made", "comments_received", "ratings_given"] },
  { id: "store", title: "Tienda y Pergaminos", description: "Compras, ahorro y Pergaminos gastados.", types: ["store_purchases", "pergamins_spent", "pergamins_saved"] }
];

function getChallengeSectionId(challenge = {}) {
  return CHALLENGE_SECTIONS.find(section => section.types.includes(challenge.type))?.id || "creative";
}

function getChallengeObjectiveLabel(challenge = {}) {
  const target = Math.max(Number(challenge.target || 1), 1);
  if (challenge.type === "oracle_uses") return `${target} uso${target === 1 ? "" : "s"} del Oraculo`;
  if (challenge.type === "votes_received") return `${target} voto${target === 1 ? "" : "s"}`;
  if (challenge.type === "stories_published") return `${target} cuento${target === 1 ? "" : "s"} publicado${target === 1 ? "" : "s"}`;
  if (challenge.type === "characters_forged") return `${target} personaje${target === 1 ? "" : "s"} forjado${target === 1 ? "" : "s"}`;
  if (challenge.type === "heroes_forged") return `${target} heroe${target === 1 ? "" : "s"} forjado${target === 1 ? "" : "s"}`;
  if (challenge.type === "villains_forged") return `${target} villano${target === 1 ? "" : "s"} forjado${target === 1 ? "" : "s"}`;
  if (challenge.type === "comments_made") return `${target} comentario${target === 1 ? "" : "s"} publicado${target === 1 ? "" : "s"}`;
  if (challenge.type === "store_purchases") return `${target} compra${target === 1 ? "" : "s"} realizada${target === 1 ? "" : "s"}`;
  if (challenge.type === "pergamins_spent") return `${target} Pergaminos gastados`;
  if (challenge.type === "pergamins_saved") return `${target} Pergaminos disponibles`;
  if (challenge.type === "comments_received") return `${target} comentario${target === 1 ? "" : "s"} recibido${target === 1 ? "" : "s"}`;
  if (challenge.type === "ratings_given") return `${target} cuento${target === 1 ? "" : "s"} puntuado${target === 1 ? "" : "s"}`;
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
  if (!els.adminActionLogList || !hasAdminPermissions()) return;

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
      feedback: "Agregó retroalimentación",
      report: "Reportó cuento",
      import_course: "Importó curso",
      add_staff: "Añadió colaborador",
      assign_staff_courses: "Asignó cursos a colaborador",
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

async function loadStaffCollaborators() {
  if (!els.staffCollaboratorsList || !hasAdminPermissions()) return;
  if (!state.firebase) {
    els.staffCollaboratorsList.innerHTML = '<p class="muted-small">Conecta Firebase para administrar colaboradores.</p>';
    return;
  }
  els.staffCollaboratorsList.innerHTML = '<p class="muted-small">Cargando colaboradores...</p>';
  try {
    const { firestore } = state.firebase;
    const snapshot = await firestore.getDocs(firestore.collection(firestore.getFirestore(), "users"));
    state.staffCollaborators = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(person => ["admin", "teacher"].includes(getCanonicalRole(person.role)))
      .map(person => ({
        ...person,
        name: cleanDisplayText(person.name || "Colaborador"),
        assignedCourses: normalizeAssignedCourses(person.assignedCourses || person.chatCourses || [])
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
    renderStaffCollaborators();
  } catch (error) {
    console.error("No se pudieron cargar los colaboradores:", error);
    els.staffCollaboratorsList.innerHTML = '<p class="import-validation-msg">No se pudo cargar el equipo. Revisa la conexión.</p>';
  }
}

function renderStaffCollaborators() {
  if (!els.staffCollaboratorsList) return;
  const courses = getKnownCourses();
  if (!state.staffCollaborators.length) {
    els.staffCollaboratorsList.innerHTML = '<p class="muted-small">Todavía no hay administradores ni profesores registrados.</p>';
    return;
  }
  els.staffCollaboratorsList.innerHTML = state.staffCollaborators.map(person => {
    const role = getCanonicalRole(person.role);
    const assigned = normalizeAssignedCourses(person.assignedCourses);
    const choices = courses.length
      ? courses.map(course => `
          <label class="staff-course-option">
            <input type="checkbox" name="assignedCourse" value="${escapeHtml(course)}" ${assigned.includes(course) ? "checked" : ""} />
            <span>${escapeHtml(formatCourseLabel(course))}</span>
          </label>`).join("")
      : '<span class="muted-small">Aún no hay cursos importados para asignar.</span>';
    return `
      <article class="staff-collaborator-card">
        <div class="staff-collaborator-identity">
          <div>
            <strong>${escapeHtml(person.name)}</strong>
            <small>${escapeHtml(person.email || person.id)}</small>
          </div>
          <span class="staff-role-badge is-${role}">${role === "admin" ? "Administrador" : "Profesor"}</span>
        </div>
        <form class="staff-course-assignment-form" data-staff-id="${escapeHtml(person.id)}">
          <fieldset ${courses.length ? "" : "disabled"}>
            <legend>Cursos habilitados para el chat</legend>
            <div class="staff-course-options">${choices}</div>
          </fieldset>
          <button class="secondary-button compact-button" type="submit" ${courses.length ? "" : "disabled"}>Guardar cursos</button>
        </form>
      </article>`;
  }).join("");
  els.staffCollaboratorsList.querySelectorAll(".staff-course-assignment-form").forEach(form => {
    form.addEventListener("submit", saveStaffCourseAssignments);
  });
}

async function saveStaffCourseAssignments(event) {
  event.preventDefault();
  if (!hasAdminPermissions() || !state.firebase) return;
  const form = event.currentTarget;
  const staffId = form.dataset.staffId;
  const assignedCourses = [...form.querySelectorAll('input[name="assignedCourse"]:checked')].map(input => input.value);
  if (!assignedCourses.length) {
    showStaffManagementMessage("Selecciona al menos un curso para este colaborador.", true);
    return;
  }
  const person = state.staffCollaborators.find(item => item.id === staffId);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Guardando...";
  try {
    const { firestore } = state.firebase;
    await firestore.updateDoc(firestore.doc(firestore.getFirestore(), "users", staffId), {
      assignedCourses,
      updatedAt: firestore.serverTimestamp(),
      updatedBy: state.email || state.rut || "",
      updatedByName: state.name || "Administrador"
    });
    if (staffId === state.email) {
      state.assignedCourses = normalizeAssignedCourses(assignedCourses);
      state.activeChatCourse = state.assignedCourses.includes(state.activeChatCourse)
        ? state.activeChatCourse
        : state.assignedCourses[0];
      listenForCourseChat();
    }
    showStaffManagementMessage(`Cursos guardados para ${person?.name || "el colaborador"}.`, false);
    await loadStaffCollaborators();
  } catch (error) {
    console.error("No se pudieron guardar los cursos del colaborador:", error);
    showStaffManagementMessage(`No se pudieron guardar los cursos: ${error.message}`, true);
    button.disabled = false;
    button.textContent = "Guardar cursos";
  }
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
    requireReason: false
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
    await loadStaffCollaborators();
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
  if (!els.cursoColegio?.value || !els.cursoNivel.value || !els.cursoLetra.value) {
    showImportValidation("Selecciona colegio, nivel y letra antes de importar la lista.");
    return;
  }
  if (!state.selectedExcelFile) {
    showImportValidation("No has seleccionado ningún archivo. Sube una lista Excel o CSV para continuar.");
    return;
  }
  if (!state.importPreview) {
    await buildImportPreview();
  }
  if (!state.importPreview || !state.importPreview.validStudents.length) {
    showImportValidation("No hay estudiantes válidos listos para importar. Revisa las observaciones de la vista previa.");
    return;
  }

  const result = await showConfirmDialog({
    title: "Confirmar importación",
    message: `Se importarán ${state.importPreview.validStudents.length} estudiantes a ${cleanDisplayText(state.importPreview.courseLabel || formatCourseLabel(state.importPreview.course))}.`,
    secondary: "Esta acción quedará registrada en el historial administrativo. Revisa la vista previa antes de continuar.",
    confirmText: "Importar estudiantes",
    requireReason: false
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
    showImportValidation("No has seleccionado ningún archivo. Sube una lista Excel o CSV para continuar.");
    renderImportPreview();
    return;
  }

  if (!isValidSpreadsheetFile(file)) {
    showImportValidation("El archivo no tiene un formato compatible. Usa Excel (.xlsx, .xls) o CSV.");
    renderImportPreview();
    return;
  }

  if (!els.cursoColegio?.value || !els.cursoNivel.value || !els.cursoLetra.value) {
    showImportValidation("Selecciona colegio, nivel y letra antes de importar la lista.");
    renderImportPreview();
    return;
  }

  try {
    const rows = await readSpreadsheetRows(file);
    state.importPreview = validateImportRows(rows, getSelectedImportCourse(), file.name);
    renderImportPreview();
  } catch (error) {
    console.error("Error al previsualizar archivo:", error);
    showImportValidation(error.message || "El archivo no se pudo leer. Usa una plantilla Excel o CSV válida.");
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

function validateImportRows(rows, courseInfo, fileName) {
  const { course, schoolCode, level, letter, label: courseLabel } = courseInfo;
  const nonEmptyRows = rows.filter(row => row && row.some(cell => String(cell ?? "").trim()));
  if (!nonEmptyRows.length) {
    throw new Error("El archivo está vacío. Usa la plantilla y agrega estudiantes antes de importar.");
  }

  const existingByRut = new Set((state.allStudents || []).map(student => student.rut));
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
      invalidRows.push({ ...base, status: "Incompleto", message: "El RUT no tiene un formato válido." });
      return;
    }
    if (seenInFile.has(normalizedRut)) {
      duplicateCount++;
      invalidRows.push({ ...base, rut: normalizedRut, status: "Duplicado", message: "RUT repetido dentro del archivo." });
      return;
    }
    if (existingByRut.has(normalizedRut)) {
      existingCount++;
      invalidRows.push({ ...base, rut: normalizedRut, status: "Duplicado", message: "Este RUT ya está registrado en un curso o colegio." });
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
      schoolCode,
      school: schoolCode,
      colegio: schoolCode,
      courseLevel: level,
      nivel: level,
      courseLetter: letter,
      letra: letter,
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
    courseLabel,
    schoolCode,
    level,
    letter,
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
    <div><strong>${escapeDisplayText(preview.courseLabel || formatCourseLabel(preview.course))}</strong><span>curso seleccionado</span></div>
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
    showImportValidation(`Se importarán ${preview.validStudents.length} estudiantes. Hay ${errorCount} registros con observaciones que no se importarán.`);
  } else if (errorCount && !preview.validStudents.length) {
    showImportValidation("Todos los registros tienen observaciones. Revisa el archivo antes de importar.");
  }
}

async function importValidatedStudents(reason = "") {
  const preview = state.importPreview;
  if (!preview?.validStudents.length) return;
  const course = preview.course;
  const courseLabel = preview.courseLabel || formatCourseLabel(course);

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
      courseLabel,
      schoolCode: preview.schoolCode,
      level: preview.level,
      letter: preview.letter,
      fileName: preview.fileName,
      importedCount: preview.validStudents.length,
      errorCount: preview.invalidRows.length,
      duplicateCount: preview.duplicateCount,
      incompleteCount: preview.incompleteCount,
      performedAt: now
    });
    await writeAdminActionLog({
      storyId: "",
      storyTitle: `Importación curso ${courseLabel}`,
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
        console.log(`Petición enviada a Drive para crear/verificar la carpeta del curso ${course} y subir la lista`);
      } catch (err) {
        console.error("Error al crear carpeta en Drive:", err);
      }
    }

    els.importSuccessMessage.textContent = preview.invalidRows.length
      ? `Se importaron ${preview.validStudents.length} estudiantes en ${courseLabel}. Hay ${preview.invalidRows.length} registros con observaciones.`
      : `Lista importada correctamente. Se registraron ${preview.validStudents.length} estudiantes en ${courseLabel}.`;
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
    showImportValidation("No se pudo importar la lista. Revisa tu conexión o intenta nuevamente.");
  } finally {
    els.importBtn.disabled = !state.importPreview?.validStudents?.length;
    els.importBtn.textContent = "Confirmar importación";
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
  els.importValidationMessage.textContent = cleanDisplayText(message);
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

function getSpellReviewFingerprint(text = "") {
  return String(text).replace(/\r\n/g, "\n").trim();
}

function resetSpellReviewState() {
  state.spellReview = {
    status: "not_run",
    fingerprint: "",
    detected: 0,
    corrected: 0,
    pending: 0
  };
}

function validateSpellReviewForPublication(body = "") {
  const review = state.spellReview || {};
  const currentFingerprint = getSpellReviewFingerprint(body);
  if (review.status === "checking") {
    return { ok: false, message: "Espera a que termine la revisión ortográfica antes de publicar." };
  }
  if (review.status === "not_run" || !review.fingerprint) {
    return { ok: false, message: "Antes de publicar debes presionar “Revisar ortografía”." };
  }
  if (review.fingerprint !== currentFingerprint) {
    return { ok: false, message: "El cuento cambió después de la revisión. Debes revisar la ortografía nuevamente." };
  }
  if (review.status !== "complete" || Number(review.pending || 0) > 0) {
    const pending = Math.max(1, Number(review.pending || review.detected || 1));
    return {
      ok: false,
      message: `Debes corregir ${pending} error${pending === 1 ? "" : "es"} antes de publicar. Mantener una palabra sin corregir no completa la revisión.`
    };
  }
  return { ok: true, message: "" };
}

function getStoryPublicationDateValue(value) {
  if (!value) return null;
  if (value?.toDate) return value.toDate();
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getStoryPublicationTime(story = {}) {
  const date = getStoryPublicationDateValue(story.publishedAt || story.createdAt || story.updatedAt);
  return date ? date.getTime() : 0;
}

function formatRemainingPublicationCooldown(ms = 0) {
  const totalMinutes = Math.max(1, Math.ceil(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours && minutes) return `${hours} hora${hours === 1 ? "" : "s"} y ${minutes} minuto${minutes === 1 ? "" : "s"}`;
  if (hours) return `${hours} hora${hours === 1 ? "" : "s"}`;
  return `${minutes} minuto${minutes === 1 ? "" : "s"}`;
}

function getStudentPublicationCooldownStatus(now = Date.now()) {
  if (!isStudentRole()) return { ok: true, remainingMs: 0, lastStory: null };
  const lastStory = (state.stories || [])
    .filter(story => isStoryOwnedByCurrentUser(story))
    .filter(story => !story.deleted && !story.isDraftRecord && !story.isAdminDraftRecord)
    .filter(story => !["draft", "deleted", "hidden"].includes(story.status || "published"))
    .filter(story => story.storyType !== "collaborative" && story.writingMode !== "collaborative")
    .sort((a, b) => getStoryPublicationTime(b) - getStoryPublicationTime(a))[0] || null;
  if (!lastStory) return { ok: true, remainingMs: 0, lastStory: null };
  const elapsed = now - getStoryPublicationTime(lastStory);
  const remainingMs = STUDENT_STORY_PUBLICATION_COOLDOWN_MS - elapsed;
  return {
    ok: remainingMs <= 0,
    remainingMs: Math.max(0, remainingMs),
    lastStory
  };
}

function validateStudentPublicationCooldown() {
  const cooldown = getStudentPublicationCooldownStatus();
  if (cooldown.ok) return { ok: true, message: "" };
  const waitText = formatRemainingPublicationCooldown(cooldown.remainingMs);
  return {
    ok: false,
    message: `Para cuidar la calidad de tus historias, puedes publicar un cuento cada 1 hora. Podrás publicar otro cuento en ${waitText}.`
  };
}

async function saveStory(event) {
  event.preventDefault();
  if (!state.name) {
    showLoginDialog();
    return;
  }

  const title = els.storyTitle.value.trim();
  const body = els.storyBody.value.trim();
  const draftValidation = modularResources.storyValidation?.validateStoryDraft
    ? modularResources.storyValidation.validateStoryDraft({ title, body, status: "published" }, { minBodyLength: 1 })
    : { ok: Boolean(title && body), firstError: "" };
  if (!draftValidation.ok) {
    if (draftValidation.firstError) alert(draftValidation.firstError);
    return;
  }
  const modeValidation = validateWritingModeBeforePublication(body);
  if (modeValidation) {
    alert(modeValidation);
    return;
  }
  const publishedTitle = buildPublishedStoryTitle(title);
  const publishedBody = buildPublishedStoryBody(body);
  const spellValidation = validateSpellReviewForPublication(body);
  if (!spellValidation.ok) {
    alert(spellValidation.message);
    document.getElementById("spellCheckBtn")?.focus();
    return;
  }

  els.saveBtn.disabled = true;
  els.saveBtn.textContent = "Guardando...";

  try {
    if (currentWritingMode === "revision" && selectedRewriteAction === "edit") {
      const original = getSelectedRewriteStory();
      if (!original || !isStoryOwnedByCurrentUser(original)) {
        throw new Error("No se puede editar este cuento.");
      }
      await updateOwnStoryFromRewriteEdit(original, {
        title: publishedTitle,
        body: publishedBody
      });
      celebrateMascot("¡Tu cuento quedó editado con las correcciones!", 4200);
      clearForm();
      showSuccessCard();
      showView("miscuentos");
      return;
    }

    if (currentWritingMode === "collaborative") {
      await saveCollaborativeStoryTurn(publishedTitle, body);
      if (isStudentRole()) {
        await addPergaminTransaction({
          type: "earn",
          amount: 18,
          reason: "Turno colaborativo escrito",
          message: "Ganaste 18 📜 Pergaminos por aportar a un cuento colaborativo.",
          actionKey: `collaborative:${selectedCollaborativeStoryId}:${getCurrentStudentId()}:${Date.now()}`,
          dailyAction: "story_publish",
          dailyLimit: PERGAMIN_LIMITS.story_publish
        });
      }
      celebrateMascot("¡Tu parte colaborativa quedó guardada!", 4200);
      clearForm();
      showSuccessCard();
      renderNotifications();
      return;
    }

    const cooldownValidation = validateStudentPublicationCooldown();
    if (!cooldownValidation.ok) {
      alert(cooldownValidation.message);
      return;
    }

    const authorRole = getCanonicalRole() || "student";
    const story = modularResources.storyService?.buildStoryRecord
      ? modularResources.storyService.buildStoryRecord({
          title: publishedTitle,
          body: publishedBody,
          user: state,
          role: authorRole,
          course: state.course || "",
          file: state.selectedFile,
          writingModeMetadata: getWritingModeMetadata(),
          oracleResults: currentOracleResults,
          oracleQuestion: currentOracleQuestion || "",
          characterForges: currentCharacterForges,
          equippedFrame: isStudentRole() ? (state.studentStats?.equippedFrame || "") : "",
          equippedTitleEffect: isStudentRole() ? (state.studentStats?.equippedTitleEffect || "") : "",
          authorDecoration: isStudentRole() ? buildAuthorDecorationSnapshot(state.studentStats) : null
        })
      : {
          id: crypto.randomUUID(),
          title: publishedTitle,
          body: publishedBody,
          author: state.name,
          authorRole,
          authorTitle: getFixedRoleTitle(authorRole),
          authorId: state.email || state.rut || state.name,
          authorEmail: state.email || "",
          authorEquippedFrame: isStudentRole() ? (state.studentStats?.equippedFrame || "") : "",
          authorEquippedTitleEffect: isStudentRole() ? (state.studentStats?.equippedTitleEffect || "") : "",
          authorDecoration: isStudentRole() ? buildAuthorDecorationSnapshot(state.studentStats) : null,
          course: state.course || "",
          status: "published",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          publishedAt: new Date().toISOString(),
          oracleResults: Array.isArray(currentOracleResults) ? [...currentOracleResults] : [],
          oracleQuestion: currentOracleQuestion || "",
          characterForges: currentCharacterForges.map(character => ({ ...character })),
          ...getWritingModeMetadata(),
          fileName: state.selectedFile?.name || "",
          fileUrl: "",
          fileType: state.selectedFile?.type || "",
          fileSize: state.selectedFile?.size || 0,
          ratingSum: 0,
          ratingCount: 0,
          ratingEvents: [],
          comments: []
        };
    story.authorTitle = getFixedRoleTitle(authorRole);

    if (isStudentRole()) {
      await loadPublicCollections();
      await processStoryChallenges(story);
      story.authorDecoration = buildAuthorDecorationSnapshot(state.studentStats, story.authorTitle);
      story.authorEquippedTitleEffect = story.authorDecoration.equippedBadgeId || story.authorEquippedTitleEffect || "";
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

    if (isStudentRole()) {
      await awardPublishedStoryOraclePergamins(story);
    }

    celebrateMascot("¡Tu cuento ya está publicado!", 4200);
    clearForm();
    showSuccessCard();
  } catch (error) {
    alert("No se pudo guardar el cuento. Revisa la configuración de Firebase o intenta de nuevo.");
    console.error(error);
  } finally {
    els.saveBtn.disabled = false;
    els.saveBtn.textContent = "📝 Publicar cuento";
  }
}

async function updateOwnStoryFromRewriteEdit(original, updates) {
  const now = new Date().toISOString();
  const nextStory = {
    ...original,
    title: updates.title,
    body: updates.body,
    content: updates.body,
    status: "published",
    updatedAt: now,
    revisedFromTeacherFeedbackAt: now
  };
  if (state.firebase) {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    await firestore.updateDoc(firestore.doc(db, "stories", original.id), {
      title: nextStory.title,
      body: nextStory.body,
      content: nextStory.content,
      status: nextStory.status,
      updatedAt: firestore.serverTimestamp(),
      revisedFromTeacherFeedbackAt: firestore.serverTimestamp()
    });
  } else {
    state.stories = (state.stories || []).map(story => story.id === original.id ? nextStory : story);
    persistLocalStories();
  }
  state.stories = (state.stories || []).map(story => story.id === original.id ? nextStory : story);
  renderStories();
  renderMyCuentos();
}

async function saveStoryToCloud(story) {
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  const storyId = story.id || crypto.randomUUID();
  await firestore.setDoc(firestore.doc(db, "stories", storyId), {
    ...story,
    id: storyId,
    createdAt: firestore.serverTimestamp()
  });
  return storyId;
}

async function uploadStoryToDrive(story) {
  if (!state.driveUploadEndpoint) {
    console.info("Subida automática a Drive pendiente: falta driveUploadEndpoint en firebase-config.js.");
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
    oracleQuestion: story.oracleQuestion || "",
    characterForges: story.characterForges || [],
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
  renderNotifications();
  populateDeleteCourseSelect();
  populateLibraryCourseFilter();
}

function listenForStories() {
  if (!state.firebase || !state.name || state.unsubscribeStories) return;
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  const storiesRef = firestore.collection(db, "stories");
  const queryUser = getCurrentQueryUser();
  const storyQueries = modularResources.storyQueries?.getStoriesQueryForUser
    ? modularResources.storyQueries.getStoriesQueryForUser(firestore, db, queryUser)
    : [firestore.query(storiesRef, firestore.orderBy("createdAt", "desc"))];

  if (!storyQueries.length) {
    state.stories = [];
    renderStories();
    renderMyCuentos();
    updateTeacherDashboardMetrics();
    return;
  }

  const snapshotBuckets = storyQueries.map(() => []);
  const unsubs = storyQueries.map((storiesQuery, index) => firestore.onSnapshot(storiesQuery, snapshot => {
    snapshotBuckets[index] = snapshot.docs;
    const latestDocs = new Map();
    snapshotBuckets.flat().forEach(doc => latestDocs.set(doc.id, doc));
    state.stories = dedupeRecordsById([...latestDocs.values()].map(doc => normalizeCloudStory(doc.id, doc.data())))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    if (hasStaffPermissions()) migrateLegacyStaffComments();
    if (hasAdminPermissions()) loadAdminDrafts();
    renderStories();
    renderMyCuentos();
    renderNotifications();
    updateTeacherDashboardMetrics();
    populateDeleteCourseSelect();
    populateLibraryCourseFilter();
  }, error => {
    console.info("No se pudo escuchar la biblioteca de cuentos.", error);
  }));
  state.unsubscribeStories = () => {
    unsubs.forEach(unsub => typeof unsub === "function" && unsub());
    state.unsubscribeStories = null;
  };
}

function getCourseChatId() {
  const selectedCourse = isStudentRole() ? state.course : state.activeChatCourse;
  return cleanDisplayText(selectedCourse || "").trim().replaceAll("/", "_");
}

function canUseSelectedCourseChat() {
  const courseId = getCourseChatId();
  if (!state.name || !courseId) return false;
  if (isStudentRole()) return Boolean(state.course);
  return hasStaffPermissions() && normalizeAssignedCourses(state.assignedCourses).includes(courseId);
}

function renderCourseChatPicker() {
  if (!els.courseChatCoursePicker || !els.courseChatCourseSelect) return;
  const courses = normalizeAssignedCourses(state.assignedCourses);
  const showPicker = hasStaffPermissions() && courses.length > 0;
  els.courseChatCoursePicker.hidden = !showPicker;
  if (!showPicker) return;
  if (!courses.includes(state.activeChatCourse)) state.activeChatCourse = courses[0];
  els.courseChatCourseSelect.innerHTML = courses
    .map(course => `<option value="${escapeHtml(course)}">${escapeHtml(formatCourseLabel(course))}</option>`)
    .join("");
  els.courseChatCourseSelect.value = state.activeChatCourse;
}

function getCourseChatStorageKey() {
  return `course_chat_${getCourseChatId()}`;
}

function normalizeCourseChatMessage(id, data = {}) {
  const rawDate = data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt;
  return {
    id,
    text: cleanDisplayText(data.text || "").trim().slice(0, 240),
    authorId: cleanDisplayText(data.authorId || ""),
    authorName: cleanDisplayText(data.authorName || "Estudiante"),
    authorTitle: cleanDisplayText(data.authorTitle || ""),
    courseId: cleanDisplayText(data.courseId || ""),
    createdAt: rawDate instanceof Date ? rawDate : (rawDate ? new Date(rawDate) : new Date())
  };
}

function renderCourseChat() {
  if (!els.courseChatCard || !els.courseChatMessages) return;
  if (state.currentView === "mi-nivel") {
    if (els.courseChatToggleBtn) els.courseChatToggleBtn.hidden = true;
    els.courseChatCard.hidden = true;
    return;
  }
  const courseId = getCourseChatId();
  renderCourseChatPicker();
  const canUseChat = canUseSelectedCourseChat();
  if (els.courseChatToggleBtn) els.courseChatToggleBtn.hidden = !canUseChat;
  if (!canUseChat) {
    els.courseChatCard.hidden = true;
    return;
  }

  const courseLabel = formatCourseLabel(courseId);
  els.courseChatTitle.textContent = `Chat de ${courseLabel}`;
  els.courseChatBadge.textContent = courseLabel;
  els.courseChatMessages.innerHTML = "";

  if (!state.courseChatMessages.length) {
    const empty = document.createElement("p");
    empty.className = "course-chat-empty";
    empty.textContent = "Todavía no hay mensajes. ¡Sé la primera persona en saludar!";
    els.courseChatMessages.appendChild(empty);
    return;
  }

  state.courseChatMessages.forEach(message => {
    const article = document.createElement("article");
    const isOwn = message.authorId && message.authorId === state.email;
    article.className = `course-chat-message${isOwn ? " is-own" : ""}`;
    const header = document.createElement("div");
    const author = document.createElement("strong");
    const time = document.createElement("time");
    const body = document.createElement("p");
    author.innerHTML = `${isOwn ? "Tú" : escapeHtml(message.authorName)}${message.authorTitle ? ` <small class="course-chat-title">(${escapeHtml(message.authorTitle)})</small>` : ""}`;
    const validDate = message.createdAt instanceof Date && !Number.isNaN(message.createdAt.getTime());
    time.textContent = validDate
      ? new Intl.DateTimeFormat("es-CL", { hour: "2-digit", minute: "2-digit" }).format(message.createdAt)
      : "Ahora";
    body.textContent = message.text;
    header.append(author, time);
    article.append(header, body);
    els.courseChatMessages.appendChild(article);
  });
  requestAnimationFrame(() => {
    els.courseChatMessages.scrollTop = els.courseChatMessages.scrollHeight;
  });
}

function listenForCourseChat() {
  if (typeof state.unsubscribeCourseChat === "function") state.unsubscribeCourseChat();
  state.unsubscribeCourseChat = null;
  state.courseChatMessages = [];
  const courseId = getCourseChatId();
  if (!canUseSelectedCourseChat()) {
    renderCourseChat();
    return;
  }

  if (!state.firebase) {
    try {
      const stored = JSON.parse(localStorage.getItem(getCourseChatStorageKey()) || "[]");
      state.courseChatMessages = Array.isArray(stored)
        ? stored.slice(-80).map(item => normalizeCourseChatMessage(item.id, item))
        : [];
    } catch {
      state.courseChatMessages = [];
    }
    renderCourseChat();
    return;
  }

  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  const messagesRef = firestore.collection(db, "courseChats", courseId, "messages");
  const messagesQuery = firestore.query(messagesRef, firestore.orderBy("createdAt", "desc"), firestore.limit(80));
  state.unsubscribeCourseChat = firestore.onSnapshot(messagesQuery, snapshot => {
    const hasNewDocs = snapshot.docChanges().some(c => c.type === "added");
    state.courseChatMessages = snapshot.docs
      .map(doc => normalizeCourseChatMessage(doc.id, doc.data()))
      .reverse();
    renderCourseChat();
    if (hasNewDocs && els.courseChatCard?.hidden && state.courseChatMessages.length > 0) {
      els.courseChatToggleBtn?.classList.add("has-unread");
    }
  }, error => {
    console.info("No se pudo cargar el chat del curso.", error);
    if (els.courseChatMessages) els.courseChatMessages.innerHTML = '<p class="course-chat-empty">No se pudo conectar con el chat. Intenta nuevamente.</p>';
  });
  renderCourseChat();
}

async function sendCourseChatMessage(event) {
  event.preventDefault();
  const courseId = getCourseChatId();
  const text = cleanDisplayText(els.courseChatInput?.value || "").replace(/\s+/g, " ").trim().slice(0, 240);
  if (!canUseSelectedCourseChat() || !state.email || !courseId || !text) return;
  
  els.courseChatInput.value = "";
  els.courseChatInput.focus();

  const stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  const unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  const studentTitle = cleanDisplayText(stats.currentTitle || unlockedTitles[unlockedTitles.length - 1] || "Estudiante del Club");
  const authorTitle = isStudentRole() ? studentTitle : (hasAdminPermissions() ? "Administrador" : "Docente");

  try {
    const message = {
      text,
      authorId: state.email,
      authorName: state.name || "Estudiante",
      authorTitle,
      courseId
    };
    if (state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      // Fire and forget para no tener retraso en la UI (Optimistic UI)
      firestore.addDoc(firestore.collection(db, "courseChats", courseId, "messages"), {
        ...message,
        createdAt: firestore.serverTimestamp()
      }).catch(error => {
        console.error("No se pudo enviar el mensaje del curso.", error);
      });
    } else {
      const localMessage = { ...message, id: `local-${Date.now()}`, createdAt: new Date().toISOString() };
      const stored = JSON.parse(localStorage.getItem(getCourseChatStorageKey()) || "[]");
      const nextMessages = [...(Array.isArray(stored) ? stored : []), localMessage].slice(-80);
      localStorage.setItem(getCourseChatStorageKey(), JSON.stringify(nextMessages));
      state.courseChatMessages = nextMessages.map(item => normalizeCourseChatMessage(item.id, item));
      renderCourseChat();
    }
  } catch (error) {
    console.error("Error al preparar el mensaje.", error);
  }
}

let legacyStaffCommentMigrationStarted = false;

function getCommentIdentityKey(value = "") {
  return cleanDisplayText(String(value || "")).trim().toLowerCase();
}

async function migrateLegacyStaffComments() {
  if (legacyStaffCommentMigrationStarted || !hasAdminPermissions() || !state.firebase) return;
  legacyStaffCommentMigrationStarted = true;
  try {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    const usersSnapshot = await firestore.getDocs(firestore.collection(db, "users"));
    const staffByIdentity = new Map();
    usersSnapshot.forEach(userDoc => {
      const profile = userDoc.data() || {};
      const role = getCanonicalRole(profile.role);
      if (!["teacher", "admin"].includes(role)) return;
      const staffProfile = { role, title: role === "admin" ? "Administrador" : "Docente" };
      [userDoc.id, profile.email, profile.rut, profile.name].forEach(identity => {
        const key = getCommentIdentityKey(identity);
        if (key) staffByIdentity.set(key, staffProfile);
      });
    });

    const changedStories = [];
    state.stories.forEach(story => {
      let changed = false;
      const comments = (Array.isArray(story.comments) ? story.comments : []).map(comment => {
        if (isStaffStoryComment(comment) && getCanonicalRole(comment.authorRole || comment.role)) return comment;
        const staffProfile = staffByIdentity.get(getCommentIdentityKey(comment.authorId))
          || staffByIdentity.get(getCommentIdentityKey(comment.author));
        if (!staffProfile) return comment;
        changed = true;
        return {
          ...comment,
          authorRole: staffProfile.role,
          authorTitle: staffProfile.title,
          isStaffComment: true
        };
      });
      if (!changed) return;
      story.comments = comments;
      changedStories.push({ id: story.id, comments });
    });

    for (let offset = 0; offset < changedStories.length; offset += 400) {
      const batch = firestore.writeBatch(db);
      changedStories.slice(offset, offset + 400).forEach(story => {
        batch.update(firestore.doc(db, "stories", story.id), { comments: story.comments });
      });
      await batch.commit();
    }
    if (changedStories.length) {
      renderStories();
      if (els.storyDialog?.open && els.storyDialog.dataset.storyId) {
        const activeStory = state.stories.find(story => story.id === els.storyDialog.dataset.storyId);
        if (activeStory) renderComments(activeStory);
      }
      console.info(`Comentarios históricos de equipo actualizados: ${changedStories.length} cuento(s).`);
    }
  } catch (error) {
    legacyStaffCommentMigrationStarted = false;
    console.error("No se pudieron actualizar los comentarios históricos del equipo:", error);
  }
}

function normalizeCloudStory(id, data) {
  if (modularResources.storyService?.normalizeStoryData) {
    return modularResources.storyService.normalizeStoryData(id, data, { normalizeCharacterForges });
  }
  const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString();
  const oracleResults = Array.isArray(data.oracleResults)
    ? data.oracleResults.map(item => ({
        ...item,
        emoji: cleanDisplayText(item.emoji || ""),
        category: cleanDisplayText(item.category || ""),
        name: cleanDisplayText(item.name || "")
      }))
    : [];
  return {
    id,
    ...data,
    title: cleanDisplayText(data.title || ""),
    body: cleanDisplayText(data.body || ""),
    author: cleanDisplayText(data.author || data.authorName || ""),
    course: cleanDisplayText(data.course || data.curso || ""),
    curso: cleanDisplayText(data.curso || data.course || ""),
    createdAt,
    ratingSum: Number(data.ratingSum || 0),
    ratingCount: Number(data.ratingCount || 0),
    ratingEvents: Array.isArray(data.ratingEvents) ? data.ratingEvents : [],
    status: data.status || "published",
    privateTeacherAnnotationsOpen: Number(data.privateTeacherAnnotationsOpen || 0),
    privateTeacherAnnotationsCount: Number(data.privateTeacherAnnotationsCount || 0),
    lastPrivateTeacherAnnotationAt: data.lastPrivateTeacherAnnotationAt?.toDate
      ? data.lastPrivateTeacherAnnotationAt.toDate().toISOString()
      : data.lastPrivateTeacherAnnotationAt || "",
    authorEquippedFrame: data.authorEquippedFrame || "",
    authorEquippedTitleEffect: data.authorEquippedTitleEffect || "",
    authorDecoration: data.authorDecoration && typeof data.authorDecoration === "object"
      ? {
          equippedTitle: cleanDisplayText(data.authorDecoration.equippedTitle || ""),
          equippedBadgeId: cleanDisplayText(data.authorDecoration.equippedBadgeId || ""),
          equippedBadgeName: cleanDisplayText(data.authorDecoration.equippedBadgeName || ""),
          equippedBadgeIcon: cleanDisplayText(data.authorDecoration.equippedBadgeIcon || "")
        }
      : null,
    updatedAt: data.updatedAt || data.createdAt || createdAt,
    comments: Array.isArray(data.comments) ? data.comments : [],
    oracleResults,
    oracleQuestion: cleanDisplayText(data.oracleQuestion || ""),
    characterForges: normalizeCharacterForges(data.characterForges, data.characterForge),
    storyType: data.storyType || "",
    collaborativeTemplateId: data.collaborativeTemplateId || "",
    collaborativeTemplateTitle: cleanDisplayText(data.collaborativeTemplateTitle || ""),
    collaborativePartCount: Number(data.collaborativePartCount || 0),
    collaborativeCurrentPartIndex: Number(data.collaborativeCurrentPartIndex || 0),
    collaborativeStatus: data.collaborativeStatus || "",
    currentAssignedStudentId: cleanDisplayText(data.currentAssignedStudentId || ""),
    currentAssignedStudentName: cleanDisplayText(data.currentAssignedStudentName || ""),
    currentAssignedPartTitle: cleanDisplayText(data.currentAssignedPartTitle || ""),
    collaborativeAssignments: Array.isArray(data.collaborativeAssignments) ? data.collaborativeAssignments.map(assignment => ({
      ...assignment,
      studentId: cleanDisplayText(assignment.studentId || ""),
      studentName: cleanDisplayText(assignment.studentName || ""),
      partTitle: cleanDisplayText(assignment.partTitle || ""),
      status: assignment.status || "pending"
    })) : [],
    collaborativeFragments: Array.isArray(data.collaborativeFragments) ? data.collaborativeFragments.map(fragment => ({
      ...fragment,
      partTitle: cleanDisplayText(fragment.partTitle || ""),
      instruction: cleanDisplayText(fragment.instruction || ""),
      text: cleanDisplayText(fragment.text || ""),
      author: cleanDisplayText(fragment.author || "")
    })) : [],
    participantNames: Array.isArray(data.participantNames) ? data.participantNames.map(cleanDisplayText) : []
  };
}

function renderStoriesLegacy() {
  els.storiesList.innerHTML = "";
  updateTeacherDashboardMetrics();
  populateLibraryCourseFilter();
  const storiesToRender = getFilteredStories();
  if (!storiesToRender.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Todavía no hay cuentos guardados.";
    els.storiesList.append(empty);
    return;
  }

  storiesToRender.forEach(story => {
    const node = els.storyTemplate.content.firstElementChild.cloneNode(true);
    applyStoryCardRewardClasses(node, story);
    node.querySelector("h3").textContent = cleanDisplayText(story.title);
    node.querySelector(".story-meta").innerHTML = (story.storyType === "collaborative" || story.writingMode === "collaborative")
      ? `Curso: ${escapeDisplayText(story.course || story.curso || story.author || "Sin curso")} <span class="story-author-title title-style-creative">Cuento colaborativo</span>`
      : renderAuthorWithDecoration(story);
    const statusBadge = node.querySelector("[data-status-badge]");
    statusBadge.textContent = getStoryStatusLabel(story.status);
    statusBadge.dataset.status = story.status || "published";
    const courseValue = story.course || story.curso || "";
    const dateValue = story.updatedAt || story.createdAt || "";
    const courseNode = node.querySelector("[data-story-course]");
    const dateNode = node.querySelector("[data-story-date]");
    if (courseNode) {
      courseNode.textContent = formatCourseLabel(courseValue);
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
    const oracleSummary = getOracleSummaryHtml(story.oracleResults, story.oracleQuestion);
    if (oracleSummary) {
      node.querySelector(".card-actions-row").insertAdjacentHTML("beforebegin", oracleSummary);
    }
    const forgeSummary = getCharacterForgeSummaryHtml(story.characterForges, story.characterForge);
    if (forgeSummary) {
      node.querySelector(".card-actions-row").insertAdjacentHTML("beforebegin", forgeSummary);
    }
    node.querySelectorAll(".story-inspiration-summary").forEach(summary => {
      summary.addEventListener("click", event => event.stopPropagation());
    });
    
    const readBtn = node.querySelector(".read-story-button");
    readBtn.addEventListener("click", event => {
      event.stopPropagation();
      openStoryDialog(story.id);
    });

    const magicBtn = node.querySelector(".read-magic-book-button");
    if (magicBtn) {
      magicBtn.addEventListener("click", event => {
        event.stopPropagation();
        openMagicBook(story.id);
      });
    }
    
  const infoBtn = node.querySelector(".info-story-button");
  const guideReviewBtn = node.querySelector(".guide-review-button");
  const feedbackBtn = node.querySelector(".feedback-story-button");
    const reportBtn = node.querySelector(".report-story-button");
    const deleteBtn = node.querySelector(".delete-story-button");
    
    bindStoryAction(infoBtn, hasStaffPermissions() && !story.isAdminDraftRecord, event => {
      event.stopPropagation();
    openStoryInfoDialog(story.id);
  });
  bindStoryAction(guideReviewBtn, hasStaffPermissions() && !story.isAdminDraftRecord, event => {
    event.stopPropagation();
    openRevisionWorkspaceDialog(story.id);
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

const LIBRARY_BOOK_COLORS = [
  ["#8e3b46", "#632833", "#f8dca2"],
  ["#315b7d", "#203f5a", "#d8edff"],
  ["#3d7755", "#28543b", "#e0f2cf"],
  ["#8d5b2d", "#663e1c", "#ffe1a6"],
  ["#67428d", "#452c65", "#f0dcff"],
  ["#b24d35", "#7d3222", "#ffe0bd"],
  ["#2d7678", "#1d5355", "#d8ffff"],
  ["#7c6b2e", "#57491c", "#fff3bb"]
];

function getLibraryBookVisual(story, index) {
  const seedText = `${story.id || ""}-${story.title || ""}-${index}`;
  let seed = 0;
  for (let charIndex = 0; charIndex < seedText.length; charIndex += 1) {
    seed = ((seed << 5) - seed + seedText.charCodeAt(charIndex)) | 0;
  }
  const palette = LIBRARY_BOOK_COLORS[Math.abs(seed) % LIBRARY_BOOK_COLORS.length];
  const votes = Math.max(0, Number(story.ratingCount || 0));
  const voteThickness = Math.min(28, Math.round(Math.sqrt(votes) * 6));
  return {
    color: palette[0],
    dark: palette[1],
    ink: palette[2],
    width: 40 + Math.abs(seed % 8) + voteThickness,
    height: 182 + Math.abs((seed >> 3) % 54),
    tilt: ((seed % 5) - 2) * 0.45,
    votes
  };
}

function createLibraryStoryDetail(story) {
  const node = els.storyTemplate.content.firstElementChild.cloneNode(true);
  node.classList.add("library-feature-card");
  applyStoryCardRewardClasses(node, story);
  node.querySelector("h3").textContent = cleanDisplayText(story.title);
  node.querySelector(".story-meta").innerHTML = (story.storyType === "collaborative" || story.writingMode === "collaborative")
    ? `Curso: ${escapeDisplayText(story.course || story.curso || story.author || "Sin curso")} <span class="story-author-title title-style-creative">Cuento colaborativo</span>`
    : renderAuthorWithDecoration(story);
  const statusBadge = node.querySelector("[data-status-badge]");
  statusBadge.textContent = getStoryStatusLabel(story.status);
  statusBadge.dataset.status = story.status || "published";
  const courseValue = story.course || story.curso || "";
  const dateValue = story.updatedAt || story.createdAt || "";
  const courseNode = node.querySelector("[data-story-course]");
  const dateNode = node.querySelector("[data-story-date]");
  if (courseNode) {
    courseNode.textContent = formatCourseLabel(courseValue);
    courseNode.closest("div").hidden = !courseValue;
  }
  if (dateNode) {
    const formattedDate = dateValue ? formatStoryDate(dateValue) : "";
    dateNode.textContent = formattedDate;
    dateNode.closest("div").hidden = !formattedDate;
  }
  node.querySelector("[data-story-votes]").textContent = String(story.ratingCount || 0);
  if (story.isAdminDraftRecord) node.querySelector(".story-score-row")?.setAttribute("hidden", "true");
  else setupRatingChoices(node, story);
  node.querySelector(".rating-summary").textContent = getRatingSummary(story);
  const oracleSummary = getOracleSummaryHtml(story.oracleResults, story.oracleQuestion);
  if (oracleSummary) node.querySelector(".card-actions-row").insertAdjacentHTML("beforebegin", oracleSummary);
  const forgeSummary = getCharacterForgeSummaryHtml(story.characterForges, story.characterForge);
  if (forgeSummary) node.querySelector(".card-actions-row").insertAdjacentHTML("beforebegin", forgeSummary);
  node.querySelectorAll(".story-inspiration-summary").forEach(summary => {
    summary.addEventListener("click", event => event.stopPropagation());
  });

  node.querySelector(".read-story-button")?.addEventListener("click", event => {
    event.stopPropagation();
    openStoryDialog(story.id);
  });
  node.querySelector(".read-magic-book-button")?.addEventListener("click", event => {
    event.stopPropagation();
    openMagicBook(story.id);
  });
  bindStoryAction(node.querySelector(".info-story-button"), hasStaffPermissions() && !story.isAdminDraftRecord, event => {
    event.stopPropagation();
    openStoryInfoDialog(story.id);
  });
  bindStoryAction(node.querySelector(".guide-review-button"), hasStaffPermissions() && !story.isAdminDraftRecord, event => {
    event.stopPropagation();
    openRevisionWorkspaceDialog(story.id);
  });
  bindStoryAction(node.querySelector(".feedback-story-button"), hasStaffPermissions() && !hasAdminPermissions(), event => {
    event.stopPropagation();
    openFeedbackDialog(story.id);
  });
  bindStoryAction(node.querySelector(".report-story-button"), hasStaffPermissions() && !hasAdminPermissions(), event => {
    event.stopPropagation();
    confirmAndReportStory(story.id);
  });
  bindStoryAction(node.querySelector(".delete-story-button"), hasAdminPermissions() && !story.isAdminDraftRecord, event => {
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
  requestAnimationFrame(() => node.classList.add("is-visible"));
  return node;
}

function createLibraryShelf(stories, selectedStoryId, shelfIndex) {
  const shelf = document.createElement("section");
  shelf.className = "library-shelf";
  shelf.setAttribute("aria-label", `Estante ${shelfIndex + 1}`);
  const books = document.createElement("div");
  books.className = "library-shelf-books";

  stories.forEach((story, index) => {
    const visual = getLibraryBookVisual(story, shelfIndex * 5 + index);
    const book = document.createElement("button");
    book.type = "button";
    book.className = "library-shelf-book";
    book.classList.toggle("is-selected", story.id === selectedStoryId);
    book.style.setProperty("--book-color", visual.color);
    book.style.setProperty("--book-dark", visual.dark);
    book.style.setProperty("--book-ink", visual.ink);
    book.style.setProperty("--book-width", `${visual.width}px`);
    book.style.setProperty("--book-height", `${visual.height}px`);
    book.style.setProperty("--book-tilt", `${visual.tilt}deg`);
    book.dataset.storyId = story.id;
    book.setAttribute("aria-label", `${story.id === selectedStoryId ? "Seleccionado: " : ""}${cleanDisplayText(story.title || "Cuento sin título")}, de ${cleanDisplayText(story.author || "Anónimo")}. ${visual.votes} voto${visual.votes === 1 ? "" : "s"}.`);
    book.setAttribute("aria-pressed", story.id === selectedStoryId ? "true" : "false");
    book.innerHTML = `
      <span class="library-book-cap" aria-hidden="true"></span>
      <span class="library-book-title">${escapeDisplayText(story.title || "Cuento sin título")}</span>
      <span class="library-book-author">${escapeDisplayText(story.author || "Anónimo")}</span>
      <span class="library-book-votes">${visual.votes} ★</span>
      <span class="library-book-mark" aria-hidden="true">✦</span>
    `;
    book.addEventListener("click", () => {
      state.librarySelectedStoryId = story.id;
      renderStories();
    });
    books.append(book);
  });

  const fillerCount = Math.max(0, 5 - stories.length);
  for (let fillerIndex = 0; fillerIndex < fillerCount; fillerIndex += 1) {
    const visual = getLibraryBookVisual({
      id: `decorative-${shelfIndex}-${fillerIndex}`,
      title: "Colección de la biblioteca",
      ratingCount: 2 + fillerIndex
    }, shelfIndex * 5 + stories.length + fillerIndex);
    const filler = document.createElement("span");
    filler.className = "library-shelf-book library-filler-book";
    filler.setAttribute("aria-hidden", "true");
    filler.style.setProperty("--book-color", visual.color);
    filler.style.setProperty("--book-dark", visual.dark);
    filler.style.setProperty("--book-ink", visual.ink);
    filler.style.setProperty("--book-width", `${visual.width}px`);
    filler.style.setProperty("--book-height", `${visual.height}px`);
    filler.style.setProperty("--book-tilt", `${visual.tilt}deg`);
    filler.innerHTML = `
      <span class="library-book-cap" aria-hidden="true"></span>
      <span class="library-book-title">Colección del Club</span>
      <span class="library-book-mark" aria-hidden="true">✦</span>
    `;
    books.append(filler);
  }

  shelf.append(books);
  shelf.insertAdjacentHTML("beforeend", `
    <div class="library-shelf-board" aria-hidden="true"></div>
    <div class="library-shelf-shadow" aria-hidden="true"></div>
  `);
  return shelf;
}

function renderStories() {
  els.storiesList.innerHTML = "";
  updateTeacherDashboardMetrics();
  populateLibraryCourseFilter();
  const storiesToRender = getFilteredStories();
  if (!storiesToRender.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Todavía no hay cuentos guardados.";
    els.storiesList.append(empty);
    if (currentWritingMode === "revision") renderRewriteStoryChoices();
    return;
  }

  if (!storiesToRender.some(story => story.id === state.librarySelectedStoryId)) {
    state.librarySelectedStoryId = storiesToRender[0].id;
  }
  const selectedStory = storiesToRender.find(story => story.id === state.librarySelectedStoryId) || storiesToRender[0];
  const layout = document.createElement("div");
  layout.className = "library-bookshelf-layout";
  const shelfArea = document.createElement("div");
  shelfArea.className = "library-bookshelf";
  shelfArea.setAttribute("aria-label", "Estantería de cuentos publicados");

  for (let index = 0; index < storiesToRender.length; index += 5) {
    shelfArea.append(createLibraryShelf(storiesToRender.slice(index, index + 5), selectedStory.id, index / 5));
  }

  const feature = document.createElement("section");
  feature.className = "library-feature";
  feature.innerHTML = `
    <div class="library-feature-heading">
      <span aria-hidden="true">📖</span>
      <div>
        <p>Cuento seleccionado</p>
        <strong>Abierto sobre el atril</strong>
      </div>
    </div>
  `;
  feature.append(createLibraryStoryDetail(selectedStory));
  layout.append(shelfArea, feature);
  els.storiesList.append(layout);
  if (currentWritingMode === "revision") renderRewriteStoryChoices();
  if (currentWritingMode === "collaborative") renderCollaborativeWorkspace();
}

function openStoryDialog(storyId) {
  const story = getVisibleStoriesForDialogs().find(item => item.id === storyId);
  if (!story) return;

  els.storyDialog.dataset.storyId = storyId;
  const isCollaborativeStory = story.storyType === "collaborative" || story.writingMode === "collaborative";
  const dialogMeta = [isCollaborativeStory ? `Curso: ${story.course || story.curso || story.author || "Sin curso"}` : `Autor/a: ${getAuthorDecorationText(story)}`];
  if (!isCollaborativeStory && (story.course || story.curso)) dialogMeta.push(`Curso: ${formatCourseLabel(story.course || story.curso)}`);
  if (isCollaborativeStory) {
    const fragments = getCollaborativeFragments(story);
    const template = getCollaborativeTemplate(story.collaborativeTemplateId);
    dialogMeta.push(`${fragments.length}/${template.parts.length} partes`);
  }
  dialogMeta.push(`Estado: ${getStoryStatusLabel(story.status)}`);
  els.dialogStoryMeta.textContent = dialogMeta.join(" · ");
  els.dialogStoryMeta.textContent = dialogMeta.map(cleanDisplayText).join(" · ");
  els.dialogStoryTitle.textContent = cleanDisplayText(story.title);
  els.dialogStars.innerHTML = story.isAdminDraftRecord ? "" : renderStars(getAverageRating(story));
  els.dialogRatingSummary.textContent = story.isAdminDraftRecord ? "Borrador guardado, no publicado." : getRatingSummary(story);
  els.dialogStoryBody.textContent = cleanDisplayText(story.body);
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

function getSelectedStoryFragment(story) {
  const selectedText = String(window.getSelection?.().toString() || "").trim();
  if (selectedText) return selectedText.slice(0, 700);
  return String(story?.body || "")
    .split(/\n\s*\n|\n/)
    .map(part => part.trim())
    .filter(Boolean)[0]
    ?.slice(0, 700) || "";
}

function openParagraphCommentDialog(story) {
  if (!story || !els.paragraphCommentDialog) return;
  const fragment = getSelectedStoryFragment(story);
  els.paragraphCommentDialog.dataset.storyId = story.id || "";
  if (els.paragraphPreviewText) {
    els.paragraphPreviewText.textContent = fragment || "Selecciona un fragmento del cuento o escribe un comentario general sobre una parte específica.";
  }
  if (els.paragraphCommentText) els.paragraphCommentText.value = "";
  els.paragraphCommentDialog.showModal();
  setTimeout(() => els.paragraphCommentText?.focus(), 0);
}

async function handleParagraphCommentSubmit(event) {
  event.preventDefault();
  const storyId = els.paragraphCommentDialog?.dataset.storyId || "";
  const story = getVisibleStoriesForDialogs().find(item => item.id === storyId);
  if (!story) return;
  const fragment = els.paragraphPreviewText?.textContent?.trim() || "";
  const commentText = els.paragraphCommentText?.value?.trim() || "";
  if (!commentText) return;
  if (hasStaffPermissions()) {
    try {
      const saved = await savePrivateTeacherAnnotation(story, fragment, commentText);
      if (saved) {
        els.paragraphCommentDialog?.close();
        alert("Corrección privada guardada para el estudiante.");
      }
    } catch (error) {
      console.error("No se pudo guardar la corrección privada.", error);
    }
    return;
  }
  const contextualComment = modularResources.feedbackService?.buildParagraphComment
    ? modularResources.feedbackService.buildParagraphComment({ fragment, comment: commentText })
    : (fragment ? `Comentario sobre fragmento: "${fragment}"\n\n${commentText}` : commentText);
  await addComment(story, contextualComment);
  els.paragraphCommentDialog?.close();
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
  const oracleSummary = getOracleSummaryHtml(story.oracleResults, story.oracleQuestion);
  if (oracleSummary) {
    els.dialogStoryFile.insertAdjacentHTML("beforeend", oracleSummary);
  }
  const forgeSummary = getCharacterForgeSummaryHtml(story.characterForges, story.characterForge);
  if (forgeSummary) {
    els.dialogStoryFile.insertAdjacentHTML("beforeend", forgeSummary);
  }
}

function openStoryInfoDialog(storyId) {
  if (!hasStaffPermissions()) return;
  const story = state.stories.find(item => item.id === storyId);
  if (!story || !els.storyInfoDialog) return;
  const infoRows = [
    ["ID del cuento", story.id],
    ["Título", story.title || "Sin título"],
    ["Autor", story.author || "Anónimo"],
    ["Curso", story.course || story.curso || "Sin curso"],
    ["Estado", getStoryStatusLabel(story.status)],
    ["Fecha de creación", formatStoryDate(story.createdAt)],
    ["Última edición", formatStoryDate(story.updatedAt || story.createdAt)],
    ["Fecha de publicación", formatStoryDate(story.publishedAt || story.createdAt)],
    ["Creado por", story.author || story.createdBy || "Sin registro"],
    ["Publicado por", story.publishedBy || story.author || "Sin registro"],
    ["Última modificación por", story.updatedByName || story.hiddenByName || story.deletedByName || "Sin registro"],
    ["Votos", String(story.ratingCount || 0)],
    ["Promedio de estrellas", getAverageRating(story).toFixed(1)],
    ["Comentarios", String((story.comments || []).length)],
    ["Revisión docente", story.teacherReview || story.hiddenReason || story.deletedReason || "Sin revisión registrada"]
  ];
  if (modularResources.storyUi?.renderStoryInfoContent) {
    modularResources.storyUi.renderStoryInfoContent(
      els.storyInfoContent,
      infoRows,
      story.teacherReview || "Aún no hay comentario docente registrado para este cuento."
    );
    els.storyInfoDialog.showModal();
    return;
  }
  const infoList = document.createElement("dl");
  infoList.className = "story-info-list";
  infoRows.forEach(([label, value]) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value || "-";
    row.append(term, description);
    infoList.append(row);
  });

  const reviewBox = document.createElement("section");
  reviewBox.className = "teacher-review-box";
  const reviewTitle = document.createElement("h3");
  reviewTitle.textContent = "Comentario del Docente administrador";
  const reviewText = document.createElement("p");
  reviewText.textContent = story.teacherReview || "Aún no hay comentario docente registrado para este cuento.";
  reviewBox.append(reviewTitle, reviewText);
  els.storyInfoContent.replaceChildren(infoList, reviewBox);
  els.storyInfoDialog.showModal();
}

async function updateStoryStatus(storyId, nextStatus, actionLabel) {
  if (!hasStaffPermissions()) {
    alert("No tienes permisos para realizar esta acción.");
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
    alert("No se pudo actualizar el estado del cuento. Revisa tu conexión o intenta nuevamente.");
  }
}

async function confirmAndReturnStory(storyId) {
  if (!hasStaffPermissions()) {
    alert("No tienes permisos para realizar esta acción.");
    return;
  }
  const story = state.stories.find(item => item.id === storyId);
  if (!story || story.deleted) return;
  const result = await showConfirmDialog({
    title: "Devolver cuento para mejorar",
    message: "El cuento saldrá de la biblioteca pública y quedará marcado para que el estudiante lo revise.",
    secondary: "La devolución quedará registrada en el historial administrativo.",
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
    alert("Cuento devuelto para mejorar. La acción fue registrada.");
  } catch (error) {
    console.error("No se pudo devolver el cuento:", error);
    alert("No se pudo devolver el cuento. Revisa tu conexión o intenta nuevamente.");
  }
}

function isStaffStoryComment(comment = {}) {
  if (comment.isStaffComment === true) return true;
  const role = getCanonicalRole(comment.authorRole || comment.role || comment.userRole || comment.performedByRole);
  if (["teacher", "admin"].includes(role)) return true;
  const sameAsCurrentStaff = hasStaffPermissions()
    && cleanDisplayText(comment.author || "").trim().toLowerCase() === cleanDisplayText(state.name || "").trim().toLowerCase();
  return Boolean(sameAsCurrentStaff);
}

function getCommentStableId(comment = {}, index = 0) {
  return comment.id || `legacy-comment-${index}-${String(comment.createdAt || "").replace(/[^a-zA-Z0-9]/g, "")}`;
}

function findCommentIndex(story = {}, commentId = "") {
  const comments = Array.isArray(story.comments) ? story.comments : [];
  return comments.findIndex((comment, index) => getCommentStableId(comment, index) === commentId || comment.id === commentId);
}

async function deleteStoryComment(story = {}, commentId = "") {
  if (!hasAdminPermissions()) {
    alert("Solo el administrador puede eliminar comentarios.");
    return;
  }
  const commentIndex = findCommentIndex(story, commentId);
  if (commentIndex < 0) {
    alert("No se encontró el comentario seleccionado.");
    return;
  }
  const comment = story.comments[commentIndex] || {};
  const confirmed = window.confirm(`¿Eliminar este comentario de ${comment.author || "un lector"}?`);
  if (!confirmed) return;
  const nextComments = story.comments.filter((_, index) => index !== commentIndex);
  try {
    story.comments = nextComments;
    await persistStorySocial(story, { comments: nextComments });
    renderComments(story);
    renderStories();
    renderNotifications();
  } catch (error) {
    console.error("No se pudo eliminar el comentario.", error);
    alert("No se pudo eliminar el comentario. Revisa la conexión e intenta nuevamente.");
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
    comments
      .map((comment, index) => ({ comment, index, id: getCommentStableId(comment, index) }))
      .reverse()
      .forEach(({ comment, id }) => {
      const item = document.createElement("article");
      const isStaffComment = isStaffStoryComment(comment);
      item.className = `comment-item${isStaffComment ? " comment-item-staff" : ""}`;
      item.dataset.commentId = id;
      const meta = document.createElement("div");
      meta.className = "comment-meta";
      const authorGroup = document.createElement("div");
      authorGroup.className = "comment-author-group";
      const author = document.createElement("strong");
      author.textContent = comment.author || "Anonimo";
      authorGroup.append(author);
      if (isStaffComment) {
        const badge = document.createElement("span");
        badge.className = "comment-staff-badge";
        const staffRole = getCanonicalRole(comment.authorRole || comment.role || comment.userRole || comment.performedByRole) || getCanonicalRole();
        badge.textContent = staffRole === "admin" ? "Administrador" : "Docente";
        authorGroup.append(badge);
      }
      const date = document.createElement("span");
      date.textContent = comment.createdAt ? formatStoryDate(comment.createdAt) : "";
      const actions = document.createElement("div");
      actions.className = "comment-actions";
      actions.append(date);
      if (hasAdminPermissions()) {
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "comment-delete-button";
        deleteButton.textContent = "Eliminar";
        deleteButton.addEventListener("click", () => deleteStoryComment(story, id));
        actions.append(deleteButton);
      }
      const text = document.createElement("p");
      text.textContent = comment.text || "";
      meta.append(authorGroup, actions);
      item.append(meta, text);
      commentsList.append(item);
    });
  }

}

function normalizeLibrarySearchText(value = "") {
  return cleanDisplayText(String(value || ""))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function getStoryFilterDate(story) {
  const rawDate = story.publishedAt || story.updatedAt || story.createdAt || story.created_at || "";
  if (!rawDate) return null;
  if (rawDate.toDate) return rawDate.toDate();
  if (rawDate.seconds) return new Date(rawDate.seconds * 1000);
  const parsed = new Date(rawDate);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function storyHasOracleResults(story) {
  return Array.isArray(story.oracleResults) && story.oracleResults.length > 0;
}

function storyHasForgeResults(story) {
  return normalizeCharacterForges(story?.characterForges, story?.characterForge).length > 0;
}

function getStoryWritingType(story) {
  const hasOracle = storyHasOracleResults(story);
  const hasForge = storyHasForgeResults(story);
  if (hasOracle && !hasForge) return "oracle";
  if (hasForge && !hasOracle) return "forge";
  const explicitMode = String(story?.writingMode || "").trim();
  if (["image", "ending", "revision", "collaborative"].includes(explicitMode)) return explicitMode;
  return "free";
}

function getFilteredStories() {
  let stories;
  if (hasStaffPermissions()) {
    stories = hasAdminPermissions()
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
      const matchesStatus = status === "all"
        || storyStatus === status
        || (status === "reported" && Boolean(story.reported || story.reportReason));
      const matchesPending = !pendingOnly || storyStatus === "pending_review";
      return matchesCourse && matchesStudent && matchesStatus && matchesPending;
    });
  } else {
    stories = state.stories.filter(story => !story.deleted);
    stories = stories.filter(story => ["published", "approved"].includes(story.status || "published"));
  }

  // Filtros universales (todos los perfiles)
  const writingTypeFilter = els.filterOracle?.value || "";
  const selectedCourse = normalizeLibrarySearchText(els.filterCourse?.value || "").trim();
  const dateFromValue = els.filterDateFrom?.value || "";
  const dateToValue = els.filterDateTo?.value || "";
  const keyword = normalizeLibrarySearchText(els.filterKeyword?.value || "").trim();
  const fromDate = dateFromValue ? new Date(`${dateFromValue}T00:00:00`) : null;
  const toDate = dateToValue ? new Date(`${dateToValue}T23:59:59`) : null;

  stories = stories.filter(story => {
    const storyWritingType = getStoryWritingType(story);
    const storyCourse = normalizeLibrarySearchText(story.course || story.curso || "").trim();
    const storyDate = getStoryFilterDate(story);

    if (writingTypeFilter && storyWritingType !== writingTypeFilter) return false;
    if (selectedCourse && storyCourse !== selectedCourse) return false;
    if (fromDate && (!storyDate || storyDate < fromDate)) return false;
    if (toDate && (!storyDate || storyDate > toDate)) return false;

    // Filtro: palabra clave / autor
    if (keyword) {
      const searchableText = normalizeLibrarySearchText([
        story.title,
        story.author,
        story.authorName,
        story.body,
        story.text,
        story.content
      ].filter(Boolean).join(" "));
      if (!searchableText.includes(keyword)) return false;
    }

    return true;
  });

  return sortStories(stories);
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
      hidden: "Necesita corrección",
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
  for (let index = 0; index < 2 && /[\u00C3\u00C2\u00E2]/.test(text); index += 1) {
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
    .replaceAll("Á", "Á")
    .replaceAll("É", "É")
    .replaceAll("Í", "Í")
    .replaceAll("Ó", "Ó")
    .replaceAll("Ú", "Ú")
    .replaceAll("Ñ", "Ñ")
    .replaceAll("ú", "ú")
    .replaceAll("á", "á")
    .replaceAll("é", "é")
    .replaceAll("í", "í")
    .replaceAll("ó", "ó")
    .replaceAll("ñ", "ñ")
    .replaceAll("—", "—")
    .replaceAll("•", "•")
    .replaceAll("→", "→")
    .replaceAll("✅", "✅")
    .replaceAll("⏳", "⏳")
    .replaceAll("·", "·")
    .replaceAll("¡", "¡")
    .replaceAll("¿", "¿");
}

const WINDOWS_1252_MOJIBAKE_BYTES = new Map(Object.entries({
  "€": 0x80,
  "‚": 0x82,
  "Æ’": 0x83,
  "„": 0x84,
  "…": 0x85,
  "†": 0x86,
  "‡": 0x87,
  "Ë†": 0x88,
  "‰": 0x89,
  "Å ": 0x8A,
  "‹": 0x8B,
  "Å’": 0x8C,
  "Å½": 0x8E,
  "‘": 0x91,
  "’": 0x92,
  "“": 0x93,
  "”": 0x94,
  "•": 0x95,
  "–": 0x96,
  "—": 0x97,
  "Ëœ": 0x98,
  "™": 0x99,
  "Å¡": 0x9A,
  "›": 0x9B,
  "Å“": 0x9C,
  "Å¾": 0x9E,
  "Å¸": 0x9F
}));

function decodeMojibakeRun(run = "") {
  const bytes = [];
  for (const char of String(run)) {
    const code = char.codePointAt(0);
    if (code <= 255) {
      bytes.push(code);
    } else if (WINDOWS_1252_MOJIBAKE_BYTES.has(char)) {
      bytes.push(WINDOWS_1252_MOJIBAKE_BYTES.get(char));
    } else {
      return run;
    }
  }
  try {
    return decodeURIComponent(bytes.map(byte => `%${byte.toString(16).padStart(2, "0")}`).join(""));
  } catch (error) {
    return run;
  }
}

function cleanDisplayText(value = "") {
  let text = String(value || "");
  const mojibakeRunPattern = /[\u00C3\u00C2\u00E2\u00F0\u00EF][\u00A0-\u00FF\u0152\u0153\u0160\u0161\u0178\u0192\u2018-\u201D\u2020-\u2026\u20AC\u2122]+/g;
  for (let index = 0; index < 3 && /[\u00C3\u00C2\u00E2\u00F0\u00EF]/.test(text); index += 1) {
    text = text.replace(mojibakeRunPattern, decodeMojibakeRun);
  }
  return text
    .replaceAll("📜", PERGAMIN_ICON)
    .replaceAll("·", "·")
    .replaceAll("¡", "¡")
    .replaceAll("¿", "¿");
}

function escapeDisplayText(value = "") {
  return escapeHtml(cleanDisplayText(value));
}

function repairDisplayTextInElement(root) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const cleaned = cleanDisplayText(walker.currentNode.nodeValue);
    if (cleaned !== walker.currentNode.nodeValue) {
      walker.currentNode.nodeValue = cleaned;
    }
  }
  root.querySelectorAll?.("[aria-label], [title], [placeholder]").forEach(element => {
    ["aria-label", "title", "placeholder"].forEach(attribute => {
      if (element.hasAttribute(attribute)) {
        const value = element.getAttribute(attribute);
        const cleaned = cleanDisplayText(value);
        if (cleaned !== value) element.setAttribute(attribute, cleaned);
      }
    });
  });
}

function scheduleDisplayTextRepair(root = document.body) {
  window.clearTimeout(window.__displayTextRepairTimer);
  window.__displayTextRepairTimer = window.setTimeout(() => repairDisplayTextInElement(root), 0);
}

function startDisplayTextRepairObserver() {
  if (window.__displayTextRepairObserver || !document.body) return;
  if (!window.__cleanDialogsInstalled) {
    const nativeAlert = window.alert.bind(window);
    const nativeConfirm = window.confirm.bind(window);
    window.alert = message => nativeAlert(cleanDisplayText(message));
    window.confirm = message => nativeConfirm(cleanDisplayText(message));
    window.__cleanDialogsInstalled = true;
  }
  repairDisplayTextInElement(document.body);
  window.__displayTextRepairObserver = new MutationObserver(mutations => {
    if (!mutations.some(mutation => mutation.type === "childList" || mutation.type === "characterData" || mutation.type === "attributes")) return;
    scheduleDisplayTextRepair(document.body);
  });
  window.__displayTextRepairObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-label", "title", "placeholder"]
  });
}

function getStoryOwnerKey(story = {}) {
  return String(story.authorId || story.authorEmail || story.ownerEmail || story.createdBy || story.email || story.author || "").toLowerCase();
}

function getStoryAuthorTitle(story = {}) {
  const fixedTitle = getFixedAuthorRoleTitle(story.authorRole || story.role || story.userRole);
  if (fixedTitle) return fixedTitle;
  if (isStoryOwnedByCurrentUser(story) && state.studentStats) {
    const liveTitle = cleanDisplayText(state.studentStats.equippedTitle || state.studentStats.currentTitle || "");
    if (liveTitle) return liveTitle;
  }
  if (story.authorDecoration?.equippedTitle) return story.authorDecoration.equippedTitle;
  return story.authorTitle || story.selectedTitle || story.studentTitle || story.unlockedTitle || "";
}

function getTitleVisualSectionByName(title = "") {
  const cleanTitle = cleanDisplayText(title).toLowerCase();
  if (!cleanTitle) return "creative";
  const rule = getStudentTitleCatalog().find(item => cleanDisplayText(item.name).toLowerCase() === cleanTitle);
  if (!rule?.challengeId) return "creative";
  const linkedChallenge = getAvailableStudentChallenges().find(challenge => challenge.id === rule.challengeId);
  return linkedChallenge ? getChallengeSectionId(linkedChallenge) : "creative";
}

function renderTitleAchievementBadge(title = "", effectId = "") {
  const markup = renderTitleWithEquippedEmoji(title, effectId);
  if (!markup) return "";
  return `<span class="story-author-title title-style-${getTitleVisualSectionByName(title)}">${markup}</span>`;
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
  if (story.authorDecoration?.equippedBadgeId) return story.authorDecoration.equippedBadgeId;
  return story.authorEquippedTitleEffect || story.equippedTitleEffect || "";
}

function getTitleEffectReward(effectId = "") {
  return CLUB_STORE_REWARDS.find(reward => reward.id === effectId && reward.category === "title_effect") || null;
}

function getEquippedBadgeId(stats = {}) {
  const equippedRewards = stats.equippedRewards && typeof stats.equippedRewards === "object" ? stats.equippedRewards : {};
  return stats.equippedBadge
    || stats.equippedTitleEffect
    || equippedRewards.badge
    || equippedRewards.insignia
    || equippedRewards.title_effect
    || "";
}

function buildAuthorDecorationSnapshot(stats = state.studentStats || getEmptyStudentStats(), fallbackTitle = "") {
  const normalizedStats = stats || {};
  const equippedBadgeId = getEquippedBadgeId(normalizedStats);
  const badgeReward = getTitleEffectReward(equippedBadgeId) || CLUB_STORE_REWARDS.find(reward => reward.id === equippedBadgeId) || null;
  return {
    equippedTitle: cleanDisplayText(normalizedStats.equippedTitle || normalizedStats.currentTitle || fallbackTitle || ""),
    equippedBadgeId: cleanDisplayText(equippedBadgeId || ""),
    equippedBadgeName: cleanDisplayText(badgeReward?.name || normalizedStats.equippedBadgeName || ""),
    equippedBadgeIcon: cleanDisplayText(badgeReward?.emoji || normalizedStats.equippedBadgeIcon || "")
  };
}

function getStoryAuthorDecoration(story = {}) {
  if (isStoryOwnedByCurrentUser(story) && state.studentStats) {
    return buildAuthorDecorationSnapshot(state.studentStats, story.authorTitle || "");
  }
  const legacyBadgeId = getStoryAuthorTitleEffect(story);
  const badgeReward = getTitleEffectReward(legacyBadgeId) || CLUB_STORE_REWARDS.find(reward => reward.id === legacyBadgeId) || null;
  const fallbackBadgeIcon = story.authorDecoration?.equippedBadgeIcon
    || story.equippedBadgeIcon
    || story.badgeIcon
    || story.authorBadgeIcon
    || story.authorBadge
    || badgeReward?.emoji
    || "";
  const fallbackBadgeName = story.authorDecoration?.equippedBadgeName
    || story.equippedBadgeName
    || story.badgeName
    || story.authorBadgeName
    || badgeReward?.name
    || "";
  return {
    equippedTitle: cleanDisplayText(story.authorDecoration?.equippedTitle || story.equippedTitle || getStoryAuthorTitle(story) || ""),
    equippedBadgeId: cleanDisplayText(story.authorDecoration?.equippedBadgeId || legacyBadgeId || ""),
    equippedBadgeName: cleanDisplayText(fallbackBadgeName),
    equippedBadgeIcon: cleanDisplayText(fallbackBadgeIcon)
  };
}

function renderAuthorWithDecoration(story = {}) {
  const authorName = escapeDisplayText(story.author || "Anónimo");
  const decoration = getStoryAuthorDecoration(story);
  const title = cleanDisplayText(decoration.equippedTitle || "");
  const badgeIcon = cleanDisplayText(decoration.equippedBadgeIcon || "");
  const badgeName = cleanDisplayText(decoration.equippedBadgeName || "");
  const badgeMarkup = badgeIcon
    ? `<span class="story-author-badge" title="${escapeDisplayText(badgeName || "Insignia equipada")}" aria-label="${escapeDisplayText(badgeName || "Insignia equipada")}">${escapeDisplayText(badgeIcon)}</span>`
    : "";
  const titleMarkup = title
    ? `<span class="story-author-title story-author-title-inline title-style-${getTitleVisualSectionByName(title)}"><span class="title-gradient">${escapeDisplayText(title)}</span></span>`
    : "";
  return `<span class="story-author-line">Autor/a: <span class="story-author-name">${authorName}</span>${badgeMarkup}${titleMarkup}</span>`;
}

function getAuthorDecorationText(story = {}) {
  const decoration = getStoryAuthorDecoration(story);
  return [story.author || "Anónimo", decoration.equippedBadgeIcon, decoration.equippedTitle]
    .filter(Boolean)
    .map(cleanDisplayText)
    .join(" ");
}

function getTitleWithEquippedEmoji(title = "", effectId = "") {
  const cleanTitle = cleanDisplayText(title);
  const effect = getTitleEffectReward(effectId);
  if (!cleanTitle || !effect?.emoji) return cleanTitle;
  return `${cleanTitle} ${effect.emoji}`;
}

function renderTitleWithEquippedEmoji(title = "", effectId = "") {
  const cleanTitle = cleanDisplayText(title);
  if (!cleanTitle) return "";
  const effect = getTitleEffectReward(effectId);
  const emoji = effect?.emoji
    ? `<span class="title-equipped-emoji" aria-label="${escapeDisplayText(effect.name)}">${escapeDisplayText(effect.emoji)}</span>`
    : "";
  return `<span class="title-gradient">${escapeDisplayText(cleanTitle)}</span>${emoji}`;
}

function getCurrentStudentTitleWithEmoji(fallback = "") {
  const stats = state.studentStats || getEmptyStudentStats();
  return getTitleWithEquippedEmoji(stats.currentTitle || fallback, stats.equippedTitleEffect || "");
}

function getStoryAuthorTitleWithEmoji(story = {}) {
  return getTitleWithEquippedEmoji(getStoryAuthorTitle(story), getStoryAuthorTitleEffect(story));
}

function getNotificationStorageKey() {
  const identity = getCurrentStudentId() || state.email || state.rut || state.name || "guest";
  return `story_notifications_read_v1:${String(identity).trim().toLowerCase()}`;
}

function getReadNotificationIds() {
  try {
    const value = JSON.parse(localStorage.getItem(getNotificationStorageKey()) || "[]");
    return new Set(Array.isArray(value) ? value : []);
  } catch {
    return new Set();
  }
}

function saveReadNotificationIds(ids) {
  localStorage.setItem(getNotificationStorageKey(), JSON.stringify([...ids].slice(-1000)));
}

function getStudentNotifications() {
  if (!isStudentRole() || !state.name) return [];
  const currentIdentity = String(getCurrentStudentId() || state.email || state.rut || state.name).trim().toLowerCase();
  const notifications = [];

  getPendingCollaborativeStoriesForStudent().forEach(story => {
    const nextPart = getCollaborativeNextPart(story);
    if (!nextPart) return;
    notifications.push({
      id: `collaborative-turn:${story.id}:${nextPart.id}`,
      storyId: story.id,
      type: "collaborative-turn",
      icon: "🤝",
      text: "Es tu turno de escribir",
      preview: `${cleanDisplayText(story.title || "Cuento colaborativo")} · ${nextPart.title}`,
      createdAt: story.updatedAt || story.createdAt || new Date().toISOString(),
      weight: 1
    });
  });

  state.stories.filter(isStoryOwnedByCurrentUser).forEach(story => {
    const storyTitle = cleanDisplayText(story.title || "tu cuento");
    const comments = Array.isArray(story.comments) ? story.comments : [];
    comments.forEach((comment, index) => {
      const commenterIdentity = String(comment.authorId || comment.author || "").trim().toLowerCase();
      if (commenterIdentity && commenterIdentity === currentIdentity) return;
      const id = `comment:${story.id}:${comment.id || comment.createdAt || index}`;
      const isStaff = isStaffStoryComment(comment);
      notifications.push({
        id,
        storyId: story.id,
        type: "comment",
        icon: isStaff ? "💡" : "💬",
        text: `${cleanDisplayText(comment.author || (isStaff ? "Tu profesor" : "Un lector"))} comentó “${storyTitle}”`,
        preview: cleanDisplayText(comment.text || ""),
        createdAt: comment.createdAt || story.updatedAt || story.createdAt,
        weight: 1,
        isStaff
      });
    });

    const ratingEvents = Array.isArray(story.ratingEvents) ? story.ratingEvents : [];
    ratingEvents.forEach((ratingEvent, index) => {
      const voterIdentity = String(ratingEvent.authorId || ratingEvent.author || "").trim().toLowerCase();
      if (voterIdentity && voterIdentity === currentIdentity) return;
      notifications.push({
        id: `like:${story.id}:${ratingEvent.id || ratingEvent.createdAt || index}`,
        storyId: story.id,
        type: "like",
        icon: "⭐",
        text: `${cleanDisplayText(ratingEvent.author || "Un lector")} valoró “${storyTitle}”`,
        preview: `${Number(ratingEvent.rating || 0)} de 5 estrellas`,
        createdAt: ratingEvent.createdAt || story.updatedAt || story.createdAt,
        weight: 1
      });
    });

    const legacyLikes = Math.max(0, Number(story.ratingCount || 0) - ratingEvents.length);
    if (legacyLikes) {
      notifications.push({
        id: `likes-summary:${story.id}:${legacyLikes}`,
        storyId: story.id,
        type: "like",
        icon: "⭐",
        text: `“${storyTitle}” recibió ${legacyLikes} ${legacyLikes === 1 ? "valoración" : "valoraciones"}`,
        preview: "Interacciones anteriores",
        createdAt: story.updatedAt || story.createdAt,
        weight: legacyLikes
      });
    }
  });

  return notifications.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

function formatNotificationTime(value) {
  const date = new Date(value || 0);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("es-CL", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function markNotificationRead(id) {
  const readIds = getReadNotificationIds();
  readIds.add(id);
  saveReadNotificationIds(readIds);
  renderNotifications();
}

function markAllNotificationsRead() {
  const readIds = getReadNotificationIds();
  getStudentNotifications().forEach(notification => readIds.add(notification.id));
  saveReadNotificationIds(readIds);
  renderNotifications();
}

function setNotificationPanelOpen(open) {
  if (!els.notificationPanel || !els.notificationBellBtn) return;
  els.notificationPanel.hidden = !open;
  els.notificationBellBtn.setAttribute("aria-expanded", String(open));
}

function bindNotificationEvents() {
  els.notificationBellBtn?.addEventListener("click", event => {
    event.stopPropagation();
    setNotificationPanelOpen(els.notificationPanel?.hidden !== false);
  });
  els.notificationPanel?.addEventListener("click", event => event.stopPropagation());
  els.markNotificationsReadBtn?.addEventListener("click", markAllNotificationsRead);
  document.addEventListener("click", () => setNotificationPanelOpen(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setNotificationPanelOpen(false);
  });
}

function renderNotifications() {
  if (!els.notificationCenter || !els.notificationList || !els.notificationBadge || !els.notificationBellBtn) return;
  const visible = isStudentRole() && Boolean(state.name);
  els.notificationCenter.hidden = !visible;
  if (!visible) {
    setNotificationPanelOpen(false);
    return;
  }

  const notifications = getStudentNotifications();
  const readIds = getReadNotificationIds();
  const unreadCount = notifications.reduce((total, notification) => total + (readIds.has(notification.id) ? 0 : notification.weight || 1), 0);
  els.notificationBadge.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
  els.notificationBadge.hidden = unreadCount === 0;
  els.notificationBellBtn.classList.toggle("has-unread", unreadCount > 0);
  els.notificationBellBtn.setAttribute("aria-label", unreadCount ? `Notificaciones: ${unreadCount} sin leer` : "Notificaciones: ninguna pendiente");
  if (els.markNotificationsReadBtn) els.markNotificationsReadBtn.disabled = unreadCount === 0;
  els.notificationList.innerHTML = "";

  if (!notifications.length) {
    const empty = document.createElement("p");
    empty.className = "notification-empty";
    empty.textContent = "Todavía no hay interacciones en tus cuentos.";
    els.notificationList.append(empty);
    return;
  }

  notifications.slice(0, 40).forEach(notification => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `bell-notification-item ${readIds.has(notification.id) ? "is-read" : "is-unread"}${notification.isStaff ? " is-staff" : ""}`;
    button.innerHTML = `<span class="notification-item-icon" aria-hidden="true">${notification.icon}</span><span class="notification-item-copy"><strong></strong><small></small><time></time></span>`;
    button.querySelector("strong").textContent = notification.text;
    button.querySelector("small").textContent = notification.preview;
    button.querySelector("time").textContent = formatNotificationTime(notification.createdAt);
    button.addEventListener("click", () => {
      markNotificationRead(notification.id);
      setNotificationPanelOpen(false);
      if (notification.type === "collaborative-turn") {
        openCollaborativeTurnFromNotification(notification.storyId);
      } else {
        showView("guardados");
        openStoryDialog(notification.storyId);
      }
    });
    els.notificationList.append(button);
  });
}

function openCollaborativeTurnFromNotification(storyId) {
  showView("crear");
  setWritingMode("collaborative");
  els.createView?.classList.remove("choosing-writing-mode");
  window.setTimeout(() => {
    selectCollaborativeStory(storyId);
    document.getElementById("collaborativeTurnPanel")?.scrollIntoView({ behavior: "smooth", block: "center" });
    els.storyBody?.focus();
  }, 80);
}

function renderUserSummary() {
  if (!els.userSummary || !els.userSummaryName || !els.userSummaryTitle || !els.userSummaryBadge || !els.userSummaryDetails) return;
  const hasSession = Boolean(state.name || state.email || state.rut);
  els.userSummary.hidden = !hasSession;
  renderNotifications();
  if (!hasSession) {
    els.userSummaryName.textContent = "";
    els.userSummaryTitle.textContent = "";
    els.userSummaryBadge.textContent = "";
    els.userSummaryBadge.removeAttribute("data-label");
    els.userSummaryDetails.textContent = "";
    els.userSummary.removeAttribute("title");
    els.userSummary.removeAttribute("aria-label");
    return;
  }

  const displayName = cleanDisplayText(state.name || state.email || state.rut || "Usuario");
  els.userSummaryName.textContent = displayName;

  if (isStudentRole()) {
    const stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
    const unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
    const title = cleanDisplayText(stats.currentTitle || unlockedTitles[unlockedTitles.length - 1] || "Estudiante del Club");
    const studentLevel = mnNivelActual(new Set(unlockedTitles).size);
    const levelLabel = `Nivel ${studentLevel}`;
    els.userSummaryTitle.textContent = title;
    els.userSummaryBadge.textContent = levelLabel;
    els.userSummaryBadge.removeAttribute("data-label");
    els.userSummaryBadge.title = `Nivel del estudiante: ${studentLevel}`;
    els.userSummaryBadge.setAttribute("aria-label", `Nivel del estudiante: ${studentLevel}`);
    els.userSummaryDetails.textContent = `${stats.pergaminsAvailable} ${PERGAMIN_ICON}`;
    els.userSummaryDetails.hidden = false;
    els.userSummary.title = `${displayName} · ${title} · ${levelLabel} · ${stats.pergaminsAvailable} Pergaminos`;
    els.userSummary.setAttribute("aria-label", els.userSummary.title);
    return;
  }

  const roleLabel = hasAdminPermissions() ? "Administrador" : "Docente";
  els.userSummaryTitle.textContent = roleLabel;
  els.userSummaryBadge.textContent = hasAdminPermissions() ? "🛡️" : "🎓";
  els.userSummaryBadge.dataset.label = roleLabel;
  els.userSummaryBadge.title = roleLabel;
  els.userSummaryBadge.setAttribute("aria-label", `Insignia: ${roleLabel}`);
  els.userSummaryDetails.textContent = "";
  els.userSummaryDetails.hidden = true;
  els.userSummary.title = `${displayName} · ${roleLabel}`;
  els.userSummary.setAttribute("aria-label", els.userSummary.title);
}

function applyStoryCardRewardClasses(card, story = {}) {
  if (!card) return;
  const frame = getStoryAuthorFrame(story);
  card.className = card.className
    .split(/\s+/)
    .filter(className => className && !/^story-frame-/.test(className) && !/^story-effect-/.test(className))
    .join(" ");
  if (frame) {
    card.classList.add("story-card-personalized", `story-frame-${frame}`);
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
      authorDecoration: buildAuthorDecorationSnapshot(state.studentStats),
      course: state.course || "",
    status: "draft",
    updatedAt: draft.updatedAt || new Date().toISOString(),
    oracleResults: Array.isArray(draft.oracleResults) ? draft.oracleResults : [],
    oracleQuestion: cleanDisplayText(draft.oracleQuestion || ""),
    characterForges: normalizeCharacterForges(draft.characterForges, draft.characterForge),
    isDraftRecord: true
  }));
}

function getOracleSummaryHtml(oracleResults = [], oracleQuestion = "") {
  const hasResults = Array.isArray(oracleResults) && oracleResults.length > 0;
  const question = cleanDisplayText(oracleQuestion || "");
  if (!hasResults && !question) return "";
  return `
    <div class="story-inspiration-summary" aria-label="Uso del Oráculo del destino">
      <strong>🎲 Utilizó el Oráculo del destino</strong>
      <details class="story-inspiration-details">
        <summary><span class="show-details-label">Ver detalles</span><span class="hide-details-label">Ocultar detalles</span></summary>
        <div class="story-oracle-summary">
          <div>
            ${oracleResults.map(item => `
              <span class="oracle-chip">
                <span aria-hidden="true">${escapeHtml(item.emoji || "✨")}</span>
                ${escapeDisplayText(item.category || "Resultado")}: ${escapeDisplayText(item.name || "")}
              </span>
            `).join("")}
          </div>
          ${question ? `<p class="oracle-summary-question"><span>Pregunta:</span> ${escapeDisplayText(question)}</p>` : ""}
        </div>
      </details>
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
  repairDisplayTextInElement(els.adminCoursesGrid);
}

function normalizeCharacterForge(value) {
  if (!value || typeof value !== "object") return null;
  const character = {
    kind: value.kind === "villain" ? "villain" : "hero",
    name: cleanDisplayText(value.name || ""),
    alterEgo: cleanDisplayText(value.alterEgo || ""),
    power: cleanDisplayText(value.power || ""),
    weakness: cleanDisplayText(value.weakness || ""),
    origin: cleanDisplayText(value.origin || ""),
    lair: cleanDisplayText(value.lair || ""),
    synopsis: cleanDisplayText(value.synopsis || "")
  };
  return character.name ? character : null;
}

function normalizeCharacterForges(values, legacyValue = null) {
  const source = Array.isArray(values) ? values : (legacyValue ? [legacyValue] : []);
  return source.map(normalizeCharacterForge).filter(Boolean);
}

function getCharacterForgeSingleSummaryHtml(characterForge) {
  const character = normalizeCharacterForge(characterForge);
  if (!character) return "";
  const label = character.kind === "villain" ? "Villano" : "Héroe";
  const icon = character.kind === "villain" ? "💀" : "🦸";
  return `
    <div class="story-oracle-summary story-forge-summary">
      <strong>${icon} ${label}: ${escapeDisplayText(character.name)}</strong>
      <div>
        <span class="oracle-chip">Poder: ${escapeDisplayText(character.power)}</span>
        <span class="oracle-chip">Debilidad: ${escapeDisplayText(character.weakness)}</span>
        <span class="oracle-chip">Guarida: ${escapeDisplayText(character.lair)}</span>
      </div>
    </div>
  `;
}

function getCharacterForgeSummaryHtml(characterForges, legacyValue = null) {
  const characters = normalizeCharacterForges(characterForges, legacyValue);
  if (!characters.length) return "";
  return `
    <div class="story-inspiration-summary" aria-label="Uso de Héroes y villanos">
      <strong>🦸 Utilizó Héroes y villanos</strong>
      <details class="story-inspiration-details">
        <summary><span class="show-details-label">Ver detalles</span><span class="hide-details-label">Ocultar detalles</span></summary>
        <div class="story-inspiration-details-content">
          ${characters.map(getCharacterForgeSingleSummaryHtml).join("")}
        </div>
      </details>
    </div>
  `;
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
  const voterId = getCurrentStudentId() || state.email || state.rut || state.name;
  const ratingEvents = Array.isArray(story.ratingEvents) ? [...story.ratingEvents] : [];
  const existingEventIndex = ratingEvents.findIndex(event => event.authorId === voterId);
  const previous = existingEventIndex >= 0 ? Number(ratingEvents[existingEventIndex].rating || 0) : 0;
  const isFirstVote = existingEventIndex < 0;
  if (existingEventIndex >= 0) {
    ratingEvents[existingEventIndex] = { ...ratingEvents[existingEventIndex], rating };
  } else {
    ratingEvents.push({
      id: crypto.randomUUID(),
      author: state.name || "Un lector",
      authorId: voterId,
      rating,
      createdAt: new Date().toISOString()
    });
  }
  story.ratingEvents = ratingEvents;
  story.ratingSum = (story.ratingSum || 0) - (previous || 0) + rating;
  story.ratingCount = (story.ratingCount || 0) + (isFirstVote ? 1 : 0);
  setLocalAction(story.id, "rating", rating);
  await persistStorySocial(story, {
    ratingSum: story.ratingSum,
    ratingCount: story.ratingCount,
    ratingEvents: story.ratingEvents
  });
  if (isStudentRole() && isStoryOwnedByCurrentUser(story)) {
    state.studentStats = refreshStudentStatsFromStories(state.studentStats || getEmptyStudentStats());
    persistStudentStats(state.studentStats);
  }
  if (isStudentRole() && isFirstVote && !isStoryOwnedByCurrentUser(story)) {
    await recordRatingGivenProgress(story);
    await addPergaminTransaction({
      type: "earn",
      amount: 4,
      reason: "Like entregado a un compañero",
      message: "Ganaste 4 📜 Pergaminos por apoyar el cuento de un compañero.",
      relatedStoryId: story.id || "",
      actionKey: `rate:${getPergaminStoryKey(story)}`,
      dailyAction: "rate_story",
      dailyLimit: PERGAMIN_LIMITS.rate_story
    });
    await addPergaminTransactionForStudent(story.authorId || story.authorEmail, {
      amount: 6,
      reason: "Like recibido",
      message: "Tu cuento recibió un like. Ganaste 6 📜 Pergaminos.",
      relatedStoryId: story.id || "",
      actionKey: `received-like:${getPergaminStoryKey(story)}:${getCurrentStudentId()}`,
      studentName: story.author || ""
    });
  }
  renderStories();
  renderNotifications();
}

async function recordRatingGivenProgress(story) {
  if (!isStudentRole() || !story || isStoryOwnedByCurrentUser(story)) return;
  let stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  const storyKey = getPergaminStoryKey(story);
  if (!storyKey || stats.ratedStoryIds.includes(storyKey)) return;
  stats.ratedStoryIds.push(storyKey);
  stats.ratingsGivenCount = stats.ratedStoryIds.length;
  const titleProgress = evaluateAllStudentTitleProgress(stats);
  stats = titleProgress.stats;
  state.studentStats = stats;
  await persistStudentStats(stats);
  titleProgress.unlockedTitles.forEach(showTitleUnlockCard);
  renderStudentAchievementProfile();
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

  const authorRole = getCanonicalRole() || "student";
  const comment = {
    id: crypto.randomUUID(),
    author: state.name,
    authorId: isStudentRole() ? getCurrentStudentId() : (state.email || state.rut || state.name),
    authorRole,
    authorTitle: authorRole === "admin" ? "Administrador" : authorRole === "teacher" ? "Docente" : "Estudiante",
    isStaffComment: ["teacher", "admin"].includes(authorRole),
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
  renderNotifications();
  if (isStudentRole()) {
    let stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
    stats.commentsMadeCount += 1;
    const titleProgress = evaluateAllStudentTitleProgress(stats);
    stats = titleProgress.stats;
    state.studentStats = stats;
    await persistStudentStats(stats);
    titleProgress.unlockedTitles.forEach(showTitleUnlockCard);
    renderStudentAchievementProfile();
  }
  if (isStudentRole() && !isStoryOwnedByCurrentUser(story) && isValidPergaminComment(text)) {
    await addPergaminTransaction({
      type: "earn",
      amount: 12,
      reason: "Comentario respetuoso",
      message: "Gracias por comentar con respeto. Ganaste 12 📜 Pergaminos.",
      relatedStoryId: story.id || "",
      actionKey: `comment:${getPergaminStoryKey(story)}`,
      source: "comment",
      sourceId: story.id || "",
      commentText: text,
      dailyAction: "comment_story",
      dailyLimit: PERGAMIN_LIMITS.comment_story
    });
    await addPergaminTransactionForStudent(story.authorId || story.authorEmail, {
      amount: 8,
      reason: "Comentario recibido",
      message: "Tu cuento recibió un comentario. Ganaste 8 📜 Pergaminos.",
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
  const shareText = `${story.title}\n\n${story.body}\n\nAutor/a: ${story.author || "Anónimo"}`;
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

function countStoryWords(text = "") {
  const matches = String(text).match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu);
  return matches ? matches.length : 0;
}

function updateStoryWordCount() {
  if (!els.storyWordCount) return;
  const count = countStoryWords(els.storyBody?.value || "");
  els.storyWordCount.value = `${count} ${count === 1 ? "palabra" : "palabras"}`;
  els.storyWordCount.textContent = els.storyWordCount.value;
}

function clearForm() {
  els.storyForm.reset();
  resetSpellReviewState();
  document.dispatchEvent(new CustomEvent("spell-review-reset"));
  state.selectedFile = null;
  state.editingDraftId = null;
  selectedImagePromptId = "";
  selectedEndingPromptId = "";
  selectedRewriteStoryId = "";
  selectedRewriteAction = "new-version";
  selectedCollaborativeStoryId = "";
  selectedCollaborativeTemplateId = "classic";
  writingModeDrafts = {};
  if (typeof currentOracleResults !== "undefined") {
    currentOracleResults = [];
    renderOracleResults();
  }
  if (typeof currentOracleQuestion !== "undefined") {
    currentOracleQuestion = "";
    renderOracleQuestion();
  }
  if (typeof oracleSessionStartIndex !== "undefined") oracleSessionStartIndex = 0;
  if (typeof currentCharacterForges !== "undefined") {
    currentCharacterForges = [];
    renderCharacterForge();
  }
  if (typeof mascotLastParagraphCount !== "undefined") mascotLastParagraphCount = 0;
  els.selectedFile.textContent = "Sin archivo seleccionado";
  updateStoryWordCount();
  updateEditorDangerState();
  setWritingMode("free", { snapshotCurrent: false, restoreDraft: false });
  document.getElementById("lockedEndingStory")?.setAttribute("hidden", "");
  document.getElementById("lockedRewriteStory")?.setAttribute("hidden", "");
  document.getElementById("rewriteTeacherCorrections")?.setAttribute("hidden", "");
  document.getElementById("collaborativePreview")?.setAttribute("hidden", "");
  document.getElementById("collaborativeTurnPanel")?.setAttribute("hidden", "");
  document.querySelectorAll("[data-image-prompt], [data-ending-rail-prompt], [data-rewrite-story], [data-collaborative-story]").forEach(button => {
    button.setAttribute("aria-pressed", "false");
  });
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
    els.onlineCount.textContent = "1";
    els.onlineCount.setAttribute("aria-label", "1 usuario en línea");
    return;
  }
  if (state.presenceTimer || state.unsubscribePresence) return;
  if (!state.firebase) {
    els.onlineCount.textContent = "1";
    els.onlineCount.setAttribute("aria-label", "1 usuario en línea");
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
    const activeCount = Math.max(active, 1);
    els.onlineCount.textContent = String(activeCount);
    els.onlineCount.setAttribute("aria-label", `${activeCount} usuario${activeCount === 1 ? "" : "s"} en línea`);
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
    alert("No tienes permisos para realizar esta acción.");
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
    title: isDelete ? "Confirmar eliminación" : "Ocultar cuento",
    message: isDelete
      ? "Esta acción marcará el cuento como eliminado y lo retirará de la biblioteca visible."
      : "Esta acción ocultará el cuento para estudiantes sin perder la evidencia pedagógica.",
    secondary: isDelete
      ? "Verifica que seleccionaste el cuento correcto. Esta acción quedará registrada en el historial administrativo."
      : "El cuento quedará disponible para revisión docente y la acción se registrará en el historial administrativo.",
    confirmText: isDelete ? "Sí, eliminar cuento" : "Ocultar cuento",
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
      ? "Cuento eliminado correctamente. La acción fue registrada en el historial administrativo."
      : "Cuento ocultado correctamente. Ya no será visible para los estudiantes.");
  } catch (error) {
    console.error("Error al moderar el cuento:", error);
    alert("No se pudo eliminar el cuento. Revisa tu conexión o intenta nuevamente.");
  }
}

function resolveStoryInput(storyOrId) {
  if (storyOrId && typeof storyOrId === "object") return storyOrId;
  return state.stories.find(item => item.id === storyOrId)
    || getVisibleStoriesForDialogs().find(item => item.id === storyOrId)
    || null;
}

function openFeedbackDialog(storyOrId) {
  if (!hasStaffPermissions() || hasAdminPermissions()) {
    alert("Solo docentes pueden agregar retroalimentación formativa.");
    return;
  }
  const story = resolveStoryInput(storyOrId);
  if (!story || story.deleted || story.isAdminDraftRecord) return;
  if (!els.feedbackDialog || !els.feedbackForm) {
    alert("No se encontró el formulario de retroalimentación.");
    return;
  }
  els.feedbackDialog.dataset.storyId = story.id;
  if (els.feedbackStrengths) els.feedbackStrengths.value = cleanDisplayText(story.feedbackStrengths || "");
  if (els.feedbackToImprove) els.feedbackToImprove.value = cleanDisplayText(story.feedbackToImprove || "");
  if (els.feedbackSuggestions) els.feedbackSuggestions.value = cleanDisplayText(story.feedbackSuggestions || "");
  if (els.feedbackGeneral) els.feedbackGeneral.value = cleanDisplayText(story.feedbackGeneral || story.teacherReview || "");
  els.feedbackDialog.showModal();
  setTimeout(() => els.feedbackStrengths?.focus(), 0);
}

async function handleFeedbackSubmit(event) {
  event.preventDefault();
  const storyId = els.feedbackDialog?.dataset.storyId || "";
  const story = resolveStoryInput(storyId);
  if (!story || !hasStaffPermissions() || hasAdminPermissions()) return;

  const feedback = {
    feedbackStrengths: cleanDisplayText(els.feedbackStrengths?.value.trim() || ""),
    feedbackToImprove: cleanDisplayText(els.feedbackToImprove?.value.trim() || ""),
    feedbackSuggestions: cleanDisplayText(els.feedbackSuggestions?.value.trim() || ""),
    feedbackGeneral: cleanDisplayText(els.feedbackGeneral?.value.trim() || "")
  };
  const now = new Date().toISOString();
  const update = modularResources.feedbackService?.normalizeFeedbackInput
    ? modularResources.feedbackService.normalizeFeedbackInput(feedback, {
        teacherId: state.email || state.rut || "",
        teacherName: state.name || "Docente",
        now
      })
    : {
        ...feedback,
        teacherReview: [
          feedback.feedbackStrengths && `Fortalezas: ${feedback.feedbackStrengths}`,
          feedback.feedbackToImprove && `Aspectos por mejorar: ${feedback.feedbackToImprove}`,
          feedback.feedbackSuggestions && `Sugerencias: ${feedback.feedbackSuggestions}`,
          feedback.feedbackGeneral && `Comentario final: ${feedback.feedbackGeneral}`
        ].filter(Boolean).join("\n\n"),
        feedbackBy: state.email || state.rut || "",
        feedbackByName: state.name || "Docente",
        feedbackAt: now,
        updatedAt: now,
        updatedBy: state.email || state.rut || "",
        updatedByName: state.name || "Docente"
      };

  try {
    if (state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      await firestore.updateDoc(firestore.doc(db, "stories", story.id), {
        ...update,
        feedbackAt: firestore.serverTimestamp(),
        updatedAt: firestore.serverTimestamp()
      });
    } else {
      Object.assign(story, update);
      persistLocalStories();
    }
    await writeAdminActionLog({
      ...getAuditPayload(story, "feedback", "Retroalimentación formativa agregada"),
      previousStatus: story.status || "published"
    });
    Object.assign(story, update);
    els.feedbackDialog?.close();
    renderStories();
    await loadAdminActionLog();
    alert("Retroalimentación guardada correctamente.");
  } catch (error) {
    console.error("No se pudo guardar la retroalimentación:", error);
    alert("No se pudo guardar la retroalimentación. Revisa tu conexión o intenta nuevamente.");
  }
}

async function confirmAndReportStory(storyOrId) {
  if (!hasStaffPermissions() || hasAdminPermissions()) {
    alert("Solo docentes pueden reportar cuentos al administrador.");
    return;
  }
  const story = resolveStoryInput(storyOrId);
  if (!story || story.deleted || story.isAdminDraftRecord) return;
  const result = await showConfirmDialog({
    title: "Reportar a administrador",
    message: `El cuento "${cleanDisplayText(story.title || "Sin título")}" quedará marcado para revisión administrativa.`,
    secondary: "El administrador verá este reporte en el historial y podrá tomar una decisión.",
    confirmText: "Enviar reporte",
    requireReason: true
  });
  if (!result.confirmed) return;

  const now = new Date().toISOString();
  const previousStatus = story.status || "published";
  const update = {
    reported: true,
    reportedAt: now,
    reportedBy: state.email || state.rut || "",
    reportedByName: state.name || "Docente",
    reportReason: result.reason,
    status: story.status === "draft" ? story.status : "pending_review",
    updatedAt: now,
    updatedBy: state.email || state.rut || "",
    updatedByName: state.name || "Docente"
  };

  try {
    if (state.firebase) {
      const { firestore } = state.firebase;
      const db = firestore.getFirestore();
      await firestore.updateDoc(firestore.doc(db, "stories", story.id), {
        ...update,
        reportedAt: firestore.serverTimestamp(),
        updatedAt: firestore.serverTimestamp()
      });
    } else {
      Object.assign(story, update);
      persistLocalStories();
    }
    await writeAdminActionLog({
      ...getAuditPayload(story, "report", result.reason),
      previousStatus
    });
    Object.assign(story, update);
    renderStories();
    updateTeacherDashboardMetrics();
    await loadAdminActionLog();
    alert("Reporte enviado al administrador.");
  } catch (error) {
    console.error("No se pudo reportar el cuento:", error);
    alert("No se pudo enviar el reporte. Revisa tu conexión o intenta nuevamente.");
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
  if (modularResources.auditService?.createAuditPayload) {
    return modularResources.auditService.createAuditPayload({
      story,
      action,
      reason,
      actor: {
        role: state.role || "teacher",
        name: state.name || "Docente",
        id: state.email || state.rut || ""
      },
      averageRating: getAverageRating(story)
    });
  }
  return {
    storyId: story.id,
    storyTitle: story.title || "Sin título",
    originalAuthorId: story.authorId || story.authorEmail || "",
    originalAuthorName: story.author || "Anónimo",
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
      console.log(`Petición enviada a Drive para borrar el cuento ${story.title}`);
    } catch (err) {
      console.error("Error al notificar a Drive sobre la eliminación:", err);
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
  if (!els.confirmDialog) return Promise.resolve({ confirmed: confirm(cleanDisplayText(message)), reason: "" });
  els.confirmDialogTitle.textContent = cleanDisplayText(title);
  els.confirmDialogMessage.textContent = cleanDisplayText(message);
  els.confirmDialogSecondary.textContent = cleanDisplayText(secondary);
  els.confirmDialogSecondary.hidden = !secondary;
  els.confirmAcceptBtn.textContent = cleanDisplayText(confirmText);
  els.confirmReasonGroup.hidden = !requireReason;
  els.confirmReasonSelect.value = "";
  els.confirmReasonOther.value = "";
  els.confirmReasonOtherWrap.hidden = true;
  els.confirmPhraseGroup.hidden = !requirePhrase;
  if (els.confirmPhraseExpected) els.confirmPhraseExpected.textContent = cleanDisplayText(phraseExpected);
  repairDisplayTextInElement(els.confirmDialog);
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

// ================= LÓGICA DE TEMA ==================
const THEME_COOLDOWN_MINUTES = 30;

function initTheme() {
  const currentTheme = localStorage.getItem("app_theme") || "pink";
  if (currentTheme === "blue") {
    document.body.classList.add("theme-blue");
  }
  updateThemeUI();
  
  const chooseTheme = theme => {
    switchTheme(theme);
    document.querySelector(".theme-switcher")?.removeAttribute("open");
  };
  els.themePink.addEventListener("click", () => chooseTheme("pink"));
  els.themeBlue.addEventListener("click", () => chooseTheme("blue"));
  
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


// ================= LÓGICA DE ELIMINACIÓN DE ESTUDIANTES ==================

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

function getStudentProfileKeys(student = {}) {
  return [student.email, student.rut, student.name]
    .filter(Boolean)
    .map(value => String(value).trim().toLowerCase());
}

function getStudentProfileStories(student = {}) {
  const keys = getStudentProfileKeys(student);
  return (state.stories || []).filter(story => {
    if (story.deleted || story.status === "deleted") return false;
    const storyKeys = [story.authorEmail, story.authorId, story.ownerEmail, story.createdBy, story.userEmail, story.author]
      .filter(Boolean)
      .map(value => String(value).trim().toLowerCase());
    return storyKeys.some(key => keys.includes(key));
  });
}

function summarizeStudentActivity(student = {}, stats = {}) {
  const stories = getStudentProfileStories(student);
  const published = stories.filter(story => ["published", "approved"].includes(story.status || "published"));
  const draftLike = stories.filter(story => ["draft", "pending_review", "submitted", "returned"].includes(story.status || ""));
  const votes = published.reduce((sum, story) => sum + Number(story.ratingCount || 0), 0);
  const ratingSum = published.reduce((sum, story) => sum + Number(story.ratingSum || 0), 0);
  const comments = stories.reduce((sum, story) => sum + (Array.isArray(story.comments) ? story.comments.length : 0), 0);
  const staffComments = stories.reduce((sum, story) => {
    const items = Array.isArray(story.comments) ? story.comments : [];
    return sum + items.filter(comment => ["teacher", "admin", "docente", "administrador"].includes(getCanonicalRole(comment.authorRole || comment.role || comment.performedByRole))).length;
  }, 0);
  const starsAverage = votes ? ratingSum / votes : 0;
  const unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  return {
    stories,
    published,
    draftLike,
    votes,
    comments,
    staffComments,
    starsAverage,
    level: Number(stats.level || mnNivelActual(new Set(unlockedTitles).size) || 1),
    xp: Number(stats.xp || 0),
    pergaminsAvailable: Number(stats.pergaminsAvailable || 0),
    pergaminsTotalEarned: Number(stats.pergaminsTotalEarned || 0),
    pergaminsSpent: Number(stats.pergaminsSpent || 0),
    ownedRewards: Array.isArray(stats.ownedRewards) ? stats.ownedRewards : [],
    unlockedTitles,
    completedChallengesCount: Number(stats.completedChallengesCount || (Array.isArray(stats.completedChallengeIds) ? stats.completedChallengeIds.length : 0)),
    equippedTitle: cleanDisplayText(stats.equippedTitle || stats.currentTitle || "")
  };
}

async function loadStudentStatsForAdmin(email) {
  if (!state.firebase || !email) return getEmptyStudentStats();
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  try {
    const snap = await firestore.getDoc(firestore.doc(db, "studentStats", email));
    return normalizeStudentStats(snap.exists() ? snap.data() : getEmptyStudentStats());
  } catch (error) {
    console.info("No se pudo cargar studentStats del perfil seleccionado.", error);
    return getEmptyStudentStats();
  }
}

function renderAdminStudentProfile(student, stats) {
  const panel = els.adminStudentProfilePanel || document.getElementById("adminStudentProfilePanel");
  if (!panel) return;
  const summary = summarizeStudentActivity(student, stats);
  const recentStories = summary.stories
    .slice()
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
    .slice(0, 5);
  const rewardsPreview = summary.ownedRewards.slice(0, 8).map(id => {
    const reward = CLUB_STORE_REWARDS.find(item => item.id === id);
    return reward ? `${reward.emoji || ""} ${reward.name}` : id;
  });
  panel.hidden = false;
  panel.innerHTML = `
    <div class="admin-student-profile-header">
      <div>
        <p class="muted">Perfil individual</p>
        <h3>${escapeDisplayText(student.name || "Estudiante sin nombre")}</h3>
        <p class="muted-small">${escapeDisplayText(student.email || "")} · ${escapeDisplayText(formatCourseLabel(student) || "Sin curso")} · ${escapeDisplayText(student.status || "Activo")}</p>
      </div>
      <button class="secondary-button compact-button" type="button" data-close-student-profile>Cerrar</button>
    </div>
    <div class="admin-student-profile-grid">
      <article><span>Pergaminos disponibles</span><strong>${summary.pergaminsAvailable} ${PERGAMIN_ICON}</strong><small>Ganados: ${summary.pergaminsTotalEarned} · Gastados: ${summary.pergaminsSpent}</small></article>
      <article><span>Nivel / XP</span><strong>Nivel ${summary.level}</strong><small>${summary.xp.toLocaleString("es-CL")} XP</small></article>
      <article><span>Cuentos publicados</span><strong>${summary.published.length}</strong><small>${summary.draftLike.length} en proceso</small></article>
      <article><span>Estrellas y votos</span><strong>${summary.starsAverage.toFixed(1)} ★</strong><small>${summary.votes} voto${summary.votes === 1 ? "" : "s"}</small></article>
      <article><span>Comentarios recibidos</span><strong>${summary.comments}</strong><small>${summary.staffComments} de docentes/admin</small></article>
      <article><span>Desafíos</span><strong>${summary.completedChallengesCount}</strong><small>completados</small></article>
    </div>
    <div class="admin-student-profile-columns">
      <section>
        <h4>Títulos y decoración</h4>
        <p><strong>Equipado:</strong> ${escapeDisplayText(summary.equippedTitle || "Sin título equipado")}</p>
        <p><strong>Títulos desbloqueados:</strong> ${summary.unlockedTitles.length}</p>
        <p class="muted-small">${summary.unlockedTitles.slice(0, 8).map(escapeDisplayText).join(", ") || "Sin títulos registrados."}</p>
      </section>
      <section>
        <h4>Recompensas</h4>
        <p><strong>Compradas:</strong> ${summary.ownedRewards.length}</p>
        <p class="muted-small">${rewardsPreview.map(escapeDisplayText).join(", ") || "Sin recompensas compradas."}</p>
      </section>
      <section>
        <h4>Últimos cuentos</h4>
        ${recentStories.length ? recentStories.map(story => `
          <p><strong>${escapeDisplayText(story.title || "Sin título")}</strong><br><small>${escapeDisplayText(getStoryStatusLabel(story.status || "published"))} · ${formatStoryDate(story.updatedAt || story.createdAt)} · ${Number(story.ratingCount || 0)} votos</small></p>
        `).join("") : `<p class="muted-small">No tiene cuentos registrados.</p>`}
      </section>
    </div>
  `;
  panel.querySelector("[data-close-student-profile]")?.addEventListener("click", () => {
    panel.hidden = true;
    panel.replaceChildren();
  });
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

window.viewStudentDetails = async function(email) {
  if (!hasStaffPermissions()) return;
  const student = (state.allStudents || []).find(item => item.email === email);
  if (!student) {
    alert("No se encontró el estudiante seleccionado.");
    return;
  }
  const panel = els.adminStudentProfilePanel || document.getElementById("adminStudentProfilePanel");
  if (panel) {
    panel.hidden = false;
    panel.innerHTML = `<p class="muted-small">Cargando perfil de ${escapeDisplayText(student.name || student.email)}...</p>`;
  }
  const stats = await loadStudentStatsForAdmin(student.email);
  renderAdminStudentProfile(student, stats);
};

window.deleteFilteredCourse = async function() {
  if (!canRunCriticalAdminActions()) {
    alert("Solo administradores pueden borrar cursos.");
    return;
  }
  const selectedCourse = cleanDisplayText(els.deleteCourseSelect?.value || "").trim();
  const nivel = document.querySelector("#filterNivel")?.value || "Todos";
  const letra = document.querySelector("#filterLetra")?.value || "Todas";
  const cursoFilter = selectedCourse || (nivel !== "Todos" && letra !== "Todas" ? `${nivel}${letra}` : "");
  
  if (!cursoFilter) {
    alert("Selecciona un curso antes de borrar. Esta acción requiere un curso específico.");
    return;
  }
  
  const result = await showConfirmDialog({
    title: "Borrar curso seleccionado",
    message: `Esta acción desactivará los estudiantes asociados al curso ${cursoFilter}; no se borrarán documentos de Firebase.`,
    secondary: "Esta acción quedará registrada en el historial administrativo y bloqueará el acceso estudiantil del curso.",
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
      const curso = cleanDisplayText(student.course || student.curso || "").trim();
      const matchesCourse = curso === cursoFilter;

      if (getCanonicalRole(student.role) === "student" && matchesCourse) {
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
      alert(`Se desactivaron correctamente ${count} estudiantes. La acción fue registrada en el historial administrativo.`);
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

// ================= LÓGICA DEL ORÁCULO MODAL ==================

const openOracleBtn = document.getElementById("openOracleBtn");
const closeOracleBtn = document.getElementById("closeOracleBtn");
const oracleModal = document.getElementById("oracleModal");
const inspirationResultTabs = [...document.querySelectorAll("[data-inspiration-result]")];
const inspirationResultPanels = [...document.querySelectorAll("[data-inspiration-panel]")];

function selectInspirationResult(result = "oracle") {
  inspirationResultTabs.forEach(tab => {
    const isActive = tab.dataset.inspirationResult === result;
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
  });
  inspirationResultPanels.forEach(panel => {
    panel.hidden = panel.dataset.inspirationPanel !== result;
  });
}

inspirationResultTabs.forEach(tab => {
  tab.addEventListener("click", () => selectInspirationResult(tab.dataset.inspirationResult));
});

if (openOracleBtn) {
  openOracleBtn.addEventListener("click", () => {
    selectInspirationResult("oracle");
    if (!oracleModal) return;
    oracleSessionStartIndex = currentOracleResults.length;
    oracleModal.removeAttribute("hidden");
    document.body.classList.add("tool-modal-open");
    closeOracleBtn?.focus({ preventScroll: true });
    // Al abrir recargamos el iframe para que la animación inicial empiece
    const iframe = document.querySelector(".oracle-iframe");
    if (iframe) {
      iframe.src = iframe.dataset.src || "or_culo_de_historias_3d.html";
    }
  });
}

if (closeOracleBtn) {
  closeOracleBtn.addEventListener("click", () => {
    closeOracleAndCreateQuestion();
  });
}

// Cerrar si hace clic fuera del contenido
if (oracleModal) {
  oracleModal.addEventListener("click", (e) => {
    if (e.target === oracleModal) {
      closeOracleAndCreateQuestion();
    }
  });
}

// ================= LÓGICA DE BORRADOR Y RESULTADOS DEL ORÁCULO ==================

const saveDraftBtn = document.getElementById("saveDraftBtn");
const oracleResultsList = document.getElementById("oracleResultsList");
const oracleQuestionCard = document.getElementById("oracleQuestionCard");
const oracleQuestionText = document.getElementById("oracleQuestionText");
const openForgeBtn = document.getElementById("openForgeBtn");
const closeForgeBtn = document.getElementById("closeForgeBtn");
const forgeModal = document.getElementById("forgeModal");
const forgeResultContent = document.getElementById("forgeResultContent");
const forgeDetailsModal = document.getElementById("forgeDetailsModal");
const closeForgeDetailsBtn = document.getElementById("closeForgeDetailsBtn");
const forgeDetailsContent = document.getElementById("forgeDetailsContent");

let oracleSessionStartIndex = 0;
let selectedCharacterForgeIndex = 0;
inspirationToolsReady = true;

function openCharacterForge() {
  selectInspirationResult("forge");
  if (!forgeModal) return;
  forgeModal.removeAttribute("hidden");
  document.body.classList.add("tool-modal-open");
  closeForgeBtn?.focus({ preventScroll: true });
  const iframe = forgeModal.querySelector(".forge-iframe");
  if (iframe && !iframe.src) iframe.src = iframe.dataset.src || "heroes-villanos.html";
}

function closeCharacterForge() {
  forgeModal?.setAttribute("hidden", "true");
  document.body.classList.remove("tool-modal-open");
}

openForgeBtn?.addEventListener("click", openCharacterForge);
closeForgeBtn?.addEventListener("click", closeCharacterForge);
forgeModal?.addEventListener("click", event => {
  if (event.target === forgeModal) closeCharacterForge();
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (oracleModal && !oracleModal.hidden) closeOracleAndCreateQuestion();
  if (forgeModal && !forgeModal.hidden) closeCharacterForge();
});

function closeCharacterDetails() {
  forgeDetailsModal?.setAttribute("hidden", "true");
}

closeForgeDetailsBtn?.addEventListener("click", closeCharacterDetails);
forgeDetailsModal?.addEventListener("click", event => {
  if (event.target === forgeDetailsModal) closeCharacterDetails();
});

function getCharacterSynopsisExcerpt(text = "", maxLength = 42) {
  const clean = cleanDisplayText(text).trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength);
  const wordBoundary = sliced.lastIndexOf(" ");
  return `${sliced.slice(0, wordBoundary > 24 ? wordBoundary : maxLength).trim()}...`;
}

function openCharacterDetails() {
  const character = normalizeCharacterForge(currentCharacterForges[selectedCharacterForgeIndex]);
  if (!character || !forgeDetailsModal || !forgeDetailsContent) return;
  const isVillain = character.kind === "villain";
  forgeDetailsContent.innerHTML = `
    <div class="forge-details-heading">
      <span class="forge-character-icon" aria-hidden="true">${isVillain ? "💀" : "🦸"}</span>
      <div><p>${isVillain ? "Villano" : "Héroe"}</p><h2 id="forgeDetailsTitle">${escapeDisplayText(character.name)}</h2></div>
    </div>
    <dl class="forge-details-grid">
      <div class="forge-trait"><dt>Identidad secreta</dt><dd>${escapeDisplayText(character.alterEgo)}</dd></div>
      <div class="forge-trait"><dt>Habilidad singular</dt><dd>${escapeDisplayText(character.power)}</dd></div>
      <div class="forge-trait"><dt>Debilidad crítica</dt><dd>${escapeDisplayText(character.weakness)}</dd></div>
      <div class="forge-trait"><dt>Origen</dt><dd>${escapeDisplayText(character.origin)}</dd></div>
      <div class="forge-trait"><dt>Guarida</dt><dd>${escapeDisplayText(character.lair)}</dd></div>
    </dl>
    <section class="forge-details-synopsis">
      <strong>Sinopsis</strong>
      <p>${escapeDisplayText(character.synopsis)}</p>
    </section>
    <button class="primary-button compact-button" type="button" data-reforge-character>Forjar otro personaje</button>
  `;
  forgeDetailsContent.querySelector("[data-reforge-character]")?.addEventListener("click", () => {
    closeCharacterDetails();
    openCharacterForge();
  });
  forgeDetailsModal.removeAttribute("hidden");
}

function renderCharacterForge() {
  if (!forgeResultContent) return;
  const characters = normalizeCharacterForges(currentCharacterForges);
  if (!characters.length) {
    forgeResultContent.innerHTML = `<p class="empty-msg">Aún no has forjado un personaje. Abre la herramienta para comenzar.</p>`;
    return;
  }
  const summaryHtml = `<div class="forge-result-summary" role="status"><strong>${characters.length}</strong><span>personaje${characters.length === 1 ? "" : "s"} guardado${characters.length === 1 ? "" : "s"}</span></div>`;
  forgeResultContent.innerHTML = summaryHtml + characters.map((character, index) => {
    const isVillain = character.kind === "villain";
    return `<article class="forge-character-card${isVillain ? " is-villain" : ""}">
      <div class="forge-character-heading">
        <span class="forge-character-icon" aria-hidden="true">${isVillain ? "💀" : "🦸"}</span>
        <div><small>${isVillain ? "Villano" : "Héroe"}</small><strong>${escapeDisplayText(character.name)}</strong></div>
      </div>
      <p class="forge-synopsis forge-synopsis-preview">${escapeDisplayText(getCharacterSynopsisExcerpt(character.synopsis))}</p>
      <button class="secondary-button compact-button" type="button" data-character-details="${index}">Ver caracter&iacute;sticas</button>
    </article>`;
  }).join("");
  forgeResultContent.querySelectorAll("[data-character-details]").forEach(button => {
    button.addEventListener("click", () => {
      selectedCharacterForgeIndex = Number(button.dataset.characterDetails) || 0;
      openCharacterDetails();
    });
  });
}

const ORACLE_QUESTION_BANKS = Object.freeze({
  character: [
    "¿Qué desea conseguir {character} y por qué es tan importante?",
    "¿Qué secreto intenta ocultar {character}?",
    "¿Qué decisión difícil debe tomar {character} antes de que sea tarde?",
    "¿Qué miedo necesita superar {character}?",
    "¿Qué promesa hizo {character} y qué ocurrirá si no la cumple?",
    "¿Qué descubre {character} sobre sí mismo durante la aventura?",
    "¿A quién necesita encontrar {character} y para qué?",
    "¿Qué error del pasado intenta corregir {character}?",
    "¿Qué poder inesperado aparece en {character}?",
    "¿Qué noticia cambia por completo el día de {character}?",
    "¿Qué desafío parece imposible para {character}?",
    "¿Por qué nadie cree la historia que cuenta {character}?",
    "¿Qué objeto perdido necesita recuperar {character}?",
    "¿Qué regla decide romper {character} y cuáles son las consecuencias?",
    "¿Qué extraño mensaje recibe {character}?",
    "¿Qué amistad inesperada transforma a {character}?",
    "¿Qué mentira debe enfrentar {character}?",
    "¿Qué misión acepta {character} sin conocer el verdadero peligro?",
    "¿Qué sucedería si {character} despertara con una habilidad nueva?",
    "¿Cómo cambia {character} después de resolver el problema principal?"
  ],
  place: [
    "¿Qué secreto permanece escondido en {place}?",
    "¿Qué ocurre en {place} cuando llega la medianoche?",
    "¿Por qué nadie se atreve a entrar en {place}?",
    "¿Qué regla extraña deben cumplir quienes visitan {place}?",
    "¿Qué cambia repentinamente en {place} y quién lo nota primero?",
    "¿Qué sonido misterioso se escucha en {place}?",
    "¿Qué puerta aparece de pronto en {place}?",
    "¿Qué peligro amenaza con destruir {place}?",
    "¿Qué recuerdo del pasado sigue vivo en {place}?",
    "¿Por qué todas las personas deben abandonar {place} antes del amanecer?",
    "¿Qué tesoro olvidado podría encontrarse en {place}?",
    "¿Qué sucede cuando alguien dice su nombre en voz alta en {place}?",
    "¿Qué fenómeno imposible comienza a ocurrir en {place}?",
    "¿Quién protege {place} y de qué amenaza?",
    "¿Qué mapa secreto conduce hasta {place}?",
    "¿Qué visitante inesperado llega a {place}?",
    "¿Qué misterio deberán resolver quienes quedan atrapados en {place}?",
    "¿Cómo era {place} antes de transformarse?",
    "¿Qué decisión puede salvar a {place}?",
    "¿Qué aventura comienza cuando se apagan todas las luces de {place}?"
  ],
  object: [
    "¿Qué poder escondido tiene {object}?",
    "¿A quién perteneció {object} y por qué fue abandonado?",
    "¿Qué ocurre cuando alguien usa {object} por primera vez?",
    "¿Por qué todos quieren encontrar {object}?",
    "¿Qué mensaje secreto contiene {object}?",
    "¿Qué problema aparece cuando {object} deja de funcionar?",
    "¿Qué promesa está relacionada con {object}?",
    "¿Cómo llegó {object} hasta las manos del protagonista?",
    "¿Qué peligro despierta al tocar {object}?",
    "¿Qué recuerdo puede mostrar {object}?",
    "¿Qué regla debe seguirse para usar {object} sin peligro?",
    "¿Qué sucedería si {object} pudiera hablar?",
    "¿Por qué {object} cambia de forma durante la noche?",
    "¿Qué persona busca recuperar {object}?",
    "¿Qué puerta o camino puede abrir {object}?",
    "¿Qué verdad revela {object} sobre el protagonista?",
    "¿Qué ocurrirá si {object} cae en manos equivocadas?",
    "¿Qué misión comienza al encontrar {object}?",
    "¿Por qué {object} solo funciona una vez?",
    "¿Cómo podría {object} resolver el problema y crear uno nuevo al mismo tiempo?"
  ],
  place_object: [
    "¿Por qué {object} estaba escondido en {place}?",
    "¿Qué ocurre en {place} cuando alguien encuentra {object}?",
    "¿Qué secreto de {place} puede revelar {object}?",
    "¿Quién dejó {object} en {place} y con qué propósito?",
    "¿Qué peligro aparece al sacar {object} de {place}?",
    "¿Qué camino se abre en {place} al usar {object}?",
    "¿Por qué {object} solo funciona dentro de {place}?",
    "¿Qué mensaje recibe quien lleva {object} hasta {place}?",
    "¿Qué parte de {place} cambia cuando {object} se activa?",
    "¿Qué guardián protege {object} en {place}?",
    "¿Cómo puede {object} salvar a quienes están atrapados en {place}?",
    "¿Qué recuerdo de {place} conserva {object}?",
    "¿Qué regla de {place} rompe quien utiliza {object}?",
    "¿Por qué todas las pistas de {place} conducen hasta {object}?",
    "¿Qué sucede si {object} desaparece de {place}?",
    "¿Qué visitante llega a {place} buscando {object}?",
    "¿Qué transformación provoca {object} en {place}?",
    "¿Qué decisión debe tomarse antes de usar {object} en {place}?",
    "¿Qué historia antigua conecta {object} con {place}?",
    "¿Cómo termina la aventura después de devolver {object} a {place}?"
  ],
  place_character: [
    "¿Qué secreto descubre {character} cuando algo comienza a cambiar en {place}?",
    "¿Por qué {character} llega a {place} cuando nadie más puede entrar?",
    "¿Qué misión debe completar {character} en {place}?",
    "¿Qué miedo enfrenta {character} al recorrer {place}?",
    "¿Quién espera a {character} dentro de {place}?",
    "¿Qué recuerdo recupera {character} al volver a {place}?",
    "¿Qué regla de {place} decide romper {character}?",
    "¿Cómo intenta {character} escapar de {place}?",
    "¿Qué poder despierta en {character} al llegar a {place}?",
    "¿Por qué {place} parece reconocer a {character}?",
    "¿Qué pista encuentra {character} en la zona más oculta de {place}?",
    "¿Qué debe proteger {character} antes de abandonar {place}?",
    "¿Qué cambio inesperado provoca {character} en {place}?",
    "¿A quién conoce {character} durante su viaje por {place}?",
    "¿Qué promesa debe cumplir {character} en {place}?",
    "¿Qué mentira sobre {place} descubre {character}?",
    "¿Por qué todas las salidas de {place} desaparecen frente a {character}?",
    "¿Qué decisión de {character} puede salvar o destruir {place}?",
    "¿Qué señal guía a {character} a través de {place}?",
    "¿Cómo cambia {character} después de sobrevivir a lo ocurrido en {place}?"
  ],
  object_character: [
    "¿Qué secreto descubre {character} al usar {object}?",
    "¿Por qué {object} eligió a {character}?",
    "¿Qué misión recibe {character} después de encontrar {object}?",
    "¿Qué poder obtiene {character} gracias a {object}?",
    "¿Qué precio debe pagar {character} por utilizar {object}?",
    "¿Quién intenta quitarle {object} a {character}?",
    "¿Qué recuerdo muestra {object} a {character}?",
    "¿Por qué {character} no puede abandonar {object}?",
    "¿Qué error comete {character} al activar {object}?",
    "¿Qué consejo le daría {object} a {character} si pudiera hablar?",
    "¿Cómo ayuda {object} a {character} a superar su mayor miedo?",
    "¿Qué verdad sobre su familia descubre {character} dentro de {object}?",
    "¿Qué ocurre cuando {object} deja de obedecer a {character}?",
    "¿Qué promesa hace {character} al recibir {object}?",
    "¿Por qué solo {character} puede usar {object}?",
    "¿Qué peligro despierta {character} al perder {object}?",
    "¿Qué decisión debe tomar {character} antes de destruir {object}?",
    "¿Cómo cambia la vida de {character} después de devolver {object}?",
    "¿Qué persona reconoce {object} en manos de {character}?",
    "¿Cómo resuelve {character} un problema usando {object} de una forma inesperada?"
  ],
  all: [
    "¿Qué secreto descubre {character} al encontrar {object} en {place}?",
    "¿Por qué {character} debe llevar {object} hasta el centro de {place}?",
    "¿Qué peligro despierta cuando {character} usa {object} en {place}?",
    "¿Quién escondió {object} en {place} y por qué esperaba a {character}?",
    "¿Cómo puede {character} salvar {place} utilizando {object}?",
    "¿Qué regla de {place} rompe {character} al tocar {object}?",
    "¿Qué mensaje recibe {character} de {object} mientras explora {place}?",
    "¿Por qué {object} cambia de forma cuando {character} entra en {place}?",
    "¿Qué recuerdo recupera {character} gracias a {object} en {place}?",
    "¿Qué decisión debe tomar {character} antes de abandonar {object} en {place}?",
    "¿Qué guardián persigue a {character} por llevar {object} dentro de {place}?",
    "¿Cómo llegó {object} a {place} y qué relación tiene con {character}?",
    "¿Qué sucede si {character} no activa {object} antes de salir de {place}?",
    "¿Qué pista encuentra {character} en {object} para recorrer {place}?",
    "¿Qué promesa debe cumplir {character} usando {object} en {place}?",
    "¿Por qué todas las salidas de {place} dependen de {object} y de {character}?",
    "¿Qué enemigo quiere impedir que {character} use {object} en {place}?",
    "¿Cómo transforma {object} a {place} después de que {character} lo utiliza?",
    "¿Qué verdad sobre {place} descubre {character} dentro de {object}?",
    "¿Cómo cambia {character} tras resolver el misterio de {object} en {place}?"
  ]
});

function getOracleSelectionType(category = "") {
  const normalized = normalizeTextForChallenge(category);
  if (normalized.includes("personaj")) return "character";
  if (normalized.includes("escenario") || normalized.includes("lugar")) return "place";
  if (normalized.includes("objeto")) return "object";
  return "";
}

function getLatestOracleSelections() {
  return currentOracleResults.slice(oracleSessionStartIndex).reduce((selections, item) => {
    const type = getOracleSelectionType(item?.category || "");
    if (type) selections[type] = item;
    return selections;
  }, {});
}

function getOracleQuestionBankKey(selections) {
  const hasCharacter = Boolean(selections.character);
  const hasPlace = Boolean(selections.place);
  const hasObject = Boolean(selections.object);
  if (hasCharacter && hasPlace && hasObject) return "all";
  if (hasPlace && hasObject) return "place_object";
  if (hasPlace && hasCharacter) return "place_character";
  if (hasObject && hasCharacter) return "object_character";
  if (hasCharacter) return "character";
  if (hasPlace) return "place";
  if (hasObject) return "object";
  return "";
}

function formatOracleQuestionElement(item, fallback) {
  const value = cleanDisplayText(item?.name || fallback || "").trim();
  return value ? value.toLocaleLowerCase("es-CL") : fallback;
}

function formatOracleQuestionObject(item) {
  const value = formatOracleQuestionElement(item, "el objeto");
  if (/^(el|la|los|las|un|una)\s/.test(value)) return value;
  const feminineObjectStarts = ["lámpara", "escalera", "puerta", "nave", "brújula", "poción", "espada", "máscara", "pluma"];
  const article = feminineObjectStarts.some(name => value.startsWith(name)) ? "la" : "el";
  return `${article} ${value}`;
}

function createOracleChallengeQuestion() {
  const selections = getLatestOracleSelections();
  const bankKey = getOracleQuestionBankKey(selections);
  const bank = ORACLE_QUESTION_BANKS[bankKey] || [];
  if (!bank.length) return "";
  const template = bank[Math.floor(Math.random() * bank.length)];
  return template
    .replaceAll("{character}", formatOracleQuestionElement(selections.character, "el personaje"))
    .replaceAll("{place}", formatOracleQuestionElement(selections.place, "el escenario"))
    .replaceAll("{object}", formatOracleQuestionObject(selections.object));
}

function renderOracleQuestion() {
  if (!oracleQuestionCard || !oracleQuestionText) return;
  oracleQuestionCard.hidden = !currentOracleQuestion;
  oracleQuestionText.textContent = currentOracleQuestion;
}

function closeOracleAndCreateQuestion() {
  if (oracleModal) oracleModal.setAttribute("hidden", "true");
  document.body.classList.remove("tool-modal-open");
  const question = createOracleChallengeQuestion();
  if (!question) return;
  currentOracleQuestion = question;
  renderOracleQuestion();
  window.setTimeout(() => oracleQuestionCard?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 80);
}

function showCharacterSavedNotification(character) {
  if (!character) return;
  document.querySelector(".character-saved-toast")?.remove();
  const isVillain = character.kind === "villain";
  const kindLabel = isVillain ? "villano" : "héroe";
  const toast = document.createElement("div");
  toast.className = `pergamin-toast character-saved-toast${isVillain ? " is-villain" : ""}`;
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.innerHTML = `
    <span class="character-saved-icon" aria-hidden="true">${isVillain ? "💀" : "🦸"}</span>
    <span><strong>¡Personaje guardado!</strong><small>Se ha guardado el ${kindLabel} «${escapeDisplayText(character.name)}».</small></span>
  `;
  document.body.append(toast);
  requestAnimationFrame(() => toast.classList.add("is-visible"));
  window.setTimeout(() => {
    toast.classList.remove("is-visible");
    window.setTimeout(() => toast.remove(), 250);
  }, 4200);
}

// Escuchar los mensajes que vienen desde el iframe del Oráculo
window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.data && event.data.type === 'ORACLE_RESULT') {
    const payload = event.data.payload;
    currentOracleResults.push(payload);
    currentOracleQuestion = "";
    renderOracleQuestion();
    renderOracleResults();
    celebrateMascot("¡El Oráculo encontró una nueva idea!", 2600);
  }
  if (event.data && event.data.type === "CHARACTER_FORGE_RESULT") {
    const character = normalizeCharacterForge(event.data.payload);
    if (!character) return;
    currentCharacterForges.push(character);
    renderCharacterForge();
    selectInspirationResult("forge");
    showCharacterSavedNotification(character);
    recordCharacterForgeProgress(character).catch(error => {
      console.info("No se pudo guardar el progreso de la Forja.", error);
    });
  }
});

function renderOracleResults() {
  if (!oracleResultsList) return;
  if (currentOracleResults.length === 0) {
    oracleResultsList.innerHTML = `<li class="empty-msg">Aún no has lanzado el dado mágico. ¡Presiona el botón para inspirarte!</li>`;
    return;
  }
  if (currentOracleResults.length === 0) {
    oracleResultsList.innerHTML = `<li class="empty-msg">Aún no has lanzado el dado mágico. ¡Presiona el botón para inspirarte!</li>`;
    return;
  }
  
  oracleResultsList.innerHTML = currentOracleResults.map(item => `
    <li class="oracle-result-card">
      <div class="oracle-result-emoji">${escapeDisplayText(item.emoji)}</div>
      <div class="oracle-result-info">
        <span class="oracle-result-cat">${escapeDisplayText(item.category)}</span>
        <span class="oracle-result-name">${escapeDisplayText(item.name)}</span>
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
      authorDecoration: buildAuthorDecorationSnapshot(state.studentStats),
      course: state.course || "",
      status: "draft",
      oracleResults: currentOracleResults,
      oracleQuestion: currentOracleQuestion || "",
      characterForges: currentCharacterForges.map(character => ({ ...character })),
      ...getWritingModeMetadata(),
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
          draftRef = firestore.doc(draftsRef); // genera id automático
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
        
        alert("¡Borrador guardado exitosamente en tu nube personal!");
        await awardDraftPergamins(draft);
        clearForm(); // El requerimiento pide limpiar la mesa
        showView("miscuentos");
        setTimeout(renderMyCuentos, 0);
      } catch (error) {
        console.error("Error guardando borrador en la nube:", error);
        alert("Error al guardar en la nube. Revisa tu conexión.");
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
      alert("¡Borrador guardado localmente!");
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
    currentOracleQuestion = "";
    oracleSessionStartIndex = 0;
    currentCharacterForges = [];
    state.currentDraft = null;
    renderOracleResults();
    renderOracleQuestion();
    renderCharacterForge();
    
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

function normalizeSpellMistake(match, text = "") {
  const word = cleanDisplayText(text.slice(Number(match.offset || 0), Number(match.offset || 0) + Number(match.length || 0))).trim();
  const suggestion = cleanDisplayText(match.replacements?.[0]?.value || "").trim();
  return {
    word,
    suggestion,
    message: cleanDisplayText(match.shortMessage || match.message || "").slice(0, 160),
    ruleId: cleanDisplayText(match.rule?.id || "").slice(0, 80),
    category: cleanDisplayText(match.rule?.category?.name || "Ortografía").slice(0, 80)
  };
}

async function saveSpellReviewLog({ text = "", matches = [] } = {}) {
  if (!state.firebase || !state.email || !isStudentRole()) return;
  const mistakes = matches
    .map(match => normalizeSpellMistake(match, text))
    .filter(item => item.word)
    .slice(0, 40);
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  try {
    await firestore.addDoc(firestore.collection(db, "spellReviewLogs"), {
      studentEmail: state.email,
      studentName: state.name || "",
      courseId: state.course || "",
      course: state.course || "",
      detected: mistakes.length,
      mistakes,
      createdAt: firestore.serverTimestamp(),
      updatedAt: firestore.serverTimestamp()
    });
  } catch (error) {
    console.info("No se pudo registrar la revisión ortográfica.", error);
  }
}

// ================= REVISOR DE ORTOGRAFÍA ==================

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

  // ---- BOTÓN PRINCIPAL ----
  spellCheckBtn.addEventListener('click', async () => {
    if (spellActive) {
      exitSpellReviewMode({ preserveReview: state.spellReview?.status === "complete" });
      return;
    }
    setMascotState("thinking");
    showMascotSpeech("Revisaré cada palabra contigo.", 2400);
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
    state.spellReview = {
      status: "checking",
      fingerprint: getSpellReviewFingerprint(text),
      detected: 0,
      corrected: 0,
      pending: 0
    };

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
      await saveSpellReviewLog({ text, matches: spellMatches });
      await awardSpellCheckPergamins();
      celebrateMascot("¡Revisión terminada!", 2200);

      if (spellMatches.length === 0) {
        state.spellReview = {
          status: "complete",
          fingerprint: getSpellReviewFingerprint(storyBody.value),
          detected: 0,
          corrected: 0,
          pending: 0
        };
        spellCheckBtn.textContent = '\u2705 \u00A1Sin errores! Bien escrito.';
        spellCheckBtn.classList.remove('checking');
        spellCheckBtn.disabled = false;
        return;
      }

      renderOverlay(text);
      spellActive = true;
      state.spellReview = {
        status: "pending",
        fingerprint: getSpellReviewFingerprint(storyBody.value),
        detected: spellMatches.length,
        corrected: 0,
        pending: spellMatches.length
      };
      spellCheckBtn.textContent = '\u270D\uFE0F Seguir escribiendo';
      spellCheckBtn.classList.remove('checking');
      spellCheckBtn.classList.add('has-details');
      spellCheckBtn.disabled = false;
    } catch (e) {
      resetSpellReviewState();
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

  // ---- CLIC EN PALABRA ERRÓNEA ----
  window._spellClick = function(span, matchIdx) {
    closePopover();
    const match = spellMatches[matchIdx];
    activeMatchIndex = matchIdx;
    currentWord = span;

    // Construir sugerencias (máx 5)
    const suggestions = match.replacements.slice(0, 5).map(r => r.value);
    spellSuggestions.innerHTML = '';
    if (suggestions.length === 0) {
      spellSuggestions.innerHTML = '<p class="spell-no-suggestions">No encontramos correcciones automáticas para esta palabra.</p>';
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

  // ---- APLICAR CORRECCIÓN ----
  function applyCorrection(replacement) {
    if (activeMatchIndex === null) return;
    const match = spellMatches[activeMatchIndex];
    const original = storyBody.value.slice(match.offset, match.offset + match.length);

    decisions = decisions.filter(decision => decision.matchIndex !== activeMatchIndex);
    decisions.push({ matchIndex: activeMatchIndex, type: 'fixed', original, result: replacement });
    replaceCurrentWord(replacement, 'spell-fixed-word');
    const corrected = new Set(
      decisions.filter(decision => decision.type === 'fixed').map(decision => decision.matchIndex)
    ).size;
    const pending = Math.max(0, spellMatches.length - corrected);
    state.spellReview = {
      status: pending === 0 ? "complete" : "pending",
      fingerprint: getSpellReviewFingerprint(storyBody.value),
      detected: spellMatches.length,
      corrected,
      pending
    };
    if (pending === 0) {
      spellCheckBtn.textContent = '\u2705 Ortograf\u00EDa corregida';
    }
    closePopover();
  }

  // ---- MANTENER PALABRA ----
  spellKeepBtn.addEventListener('click', () => {
    if (activeMatchIndex === null) return;
    const match = spellMatches[activeMatchIndex];
    const original = storyBody.value.slice(match.offset, match.offset + match.length);
    decisions = decisions.filter(decision => decision.matchIndex !== activeMatchIndex);
    decisions.push({ matchIndex: activeMatchIndex, type: 'kept', original, result: original });
    const corrected = new Set(
      decisions.filter(decision => decision.type === 'fixed').map(decision => decision.matchIndex)
    ).size;
    state.spellReview = {
      status: "pending",
      fingerprint: getSpellReviewFingerprint(storyBody.value),
      detected: spellMatches.length,
      corrected,
      pending: Math.max(1, spellMatches.length - corrected)
    };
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
    updateStoryWordCount();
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
    updateStoryWordCount();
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

  function exitSpellReviewMode({ preserveReview = false, focus = true } = {}) {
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
    if (!preserveReview) resetSpellReviewState();
    if (focus) storyBody.focus();
  }
  storyBody.addEventListener("input", () => {
    if (state.spellReview?.status === "not_run") return;
    resetSpellReviewState();
    spellCheckBtn.textContent = '\u{1F50D} Revisar ortograf\u00EDa';
    spellCheckBtn.classList.remove('has-details', 'checking');
    spellCheckBtn.disabled = false;
  });
  document.addEventListener("spell-review-reset", () => {
    exitSpellReviewMode({ preserveReview: false, focus: false });
  });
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
        <span class="spell-stat-badge error">🔴 ${total} error${total !== 1 ? 'es' : ''} detectado${total !== 1 ? 's' : ''}</span>
        <span class="spell-stat-badge fixed">✅ ${fixed} corregido${fixed !== 1 ? 's' : ''}</span>
        <span class="spell-stat-badge kept">📌 ${kept} mantenido${kept !== 1 ? 's' : ''}</span>
        ${pending > 0 ? `<span class="spell-stat-badge error">⏳ ${pending} sin revisar</span>` : ''}
      </div>
      ${decisions.length === 0 ? '<p style="color:var(--text-muted);text-align:center;font-style:italic">Aún no has tomado decisiones sobre los errores.</p>' : ''}
      ${decisions.map(d => `
        <div class="spell-detail-item">
          ${d.type === 'fixed'
            ? `<span class="spell-detail-original">${d.original}</span>
               <span class="spell-detail-arrow">→</span>
               <span class="spell-detail-result">${d.result}</span>`
            : `<span class="spell-kept-word" style="font-weight:600">📌 "${d.original}"</span>
               <span class="spell-detail-kept">— mantenido como nombre propio</span>`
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

// ================= BOTÓN ELIMINAR CUENTO + MIS CUENTOS ===================

// Botón Eliminar cuento activo en el editor
(function() {
  const deleteStoryBtn = document.getElementById('deleteStoryBtn');
  if (!deleteStoryBtn) return;

  deleteStoryBtn.addEventListener('click', async () => {
    // Buscar si el cuento actual ya está publicado
    const title = els.storyTitle ? els.storyTitle.value.trim() : '';
    const author = state.name;
    if (!title) {
      alert('No hay ningún cuento cargado para eliminar.');
      return;
    }
  });
})();

function renderMyCuentos() {
  const container = document.getElementById("myCuentosList");
  if (!container) return;
  renderStudentAchievementProfile();
  
  try {
    if (!state.name) {
      container.innerHTML = '<p class="muted" style="text-align:center;padding:24px">Inicia sesión para ver tus cuentos.</p>';
      repairDisplayTextInElement(container);
      return;
    }

    const publishedStories = state.stories.filter(story => isStoryOwnedByCurrentUser(story) && !story.deleted);
    const draftStories = getDraftStoriesForCurrentUser();
    const myStories = [...draftStories, ...publishedStories];
    container.replaceChildren();

    if (!myStories.length) {
      container.innerHTML = `
        <div class="empty-state">
          <strong>Aún no tienes cuentos creados.</strong>
          <p>Comienza escribiendo tu primera historia en la Mesa de escritura.</p>
          <button class="primary-button compact-button" type="button" data-create-first-story>Crear mi primer cuento</button>
        </div>`;
      return;
    }


    myStories.forEach(story => {
      const status = story.status || "published";
      const rawDate = story.updatedAt || story.createdAt || story.ts;
      const date = rawDate ? formatStoryDate(rawDate) : "";
      const metaParts = [date, story.course || story.curso].filter(Boolean);
      const excerpt = story.body ? `${story.body.slice(0, 160)}${story.body.length > 160 ? "..." : ""}` : "Borrador sin texto todavía.";
      const card = document.createElement("article");
      card.className = "story-card";
      applyStoryCardRewardClasses(card, story);
      card.innerHTML = `
        <div class="story-card-header">
          <div>
            <h3 class="story-card-title">${escapeDisplayText(story.title || "Cuento sin título")}</h3>
            <p class="story-card-meta muted" style="font-size:0.78rem">${escapeHtml(metaParts.join(" • "))}</p>
          </div>
          <span class="status-badge" data-status="${escapeHtml(status)}">${escapeHtml(getStoryStatusLabel(status))}</span>
        </div>
        ${getOracleSummaryHtml(story.oracleResults, story.oracleQuestion)}
        ${getCharacterForgeSummaryHtml(story.characterForges, story.characterForge)}
        <p class="story-card-body" style="font-size:0.9rem;margin-top:8px;color:var(--text-muted)">${escapeDisplayText(excerpt)}</p>
        <div class="card-actions-row">
          ${story.isDraftRecord
            ? `<button class="secondary-button compact-button" type="button" data-edit-draft>Editar borrador</button>
               <button class="secondary-button danger-btn" style="font-size:0.8rem;padding:4px 12px" type="button" data-delete-draft="${escapeHtml(story.id)}">Eliminar borrador</button>`
            : `<button class="read-story-button" type="button" data-open-story="${escapeHtml(story.id)}">Leer cuento</button>
               <button class="read-magic-book-button" type="button" data-open-magic="${escapeHtml(story.id)}">Leer en un libro mágico</button>`}
        </div>
      `;

      card.querySelector("[data-edit-draft]")?.addEventListener("click", () => {
        state.editingDraftId = story.id;
        if (els.storyTitle) els.storyTitle.value = story.title || "";
        if (els.storyBody) els.storyBody.value = story.body || "";
        updateStoryWordCount();
        currentOracleResults = Array.isArray(story.oracleResults) ? story.oracleResults : [];
        currentOracleQuestion = cleanDisplayText(story.oracleQuestion || "");
        currentCharacterForges = normalizeCharacterForges(story.characterForges, story.characterForge);
        renderOracleResults();
        renderOracleQuestion();
        renderCharacterForge();
        setWritingMode(story.writingMode || "free", { snapshotCurrent: false, restoreDraft: false });
        snapshotCurrentWritingModeDraft();
        showView("crear");
        setTimeout(() => els.storyTitle?.focus(), 120);
      });

      // Magic book reader button
      card.querySelector("[data-open-magic]")?.addEventListener("click", () => {
        openMagicBook(story.id);
      });

      card.querySelector("[data-delete-draft]")?.addEventListener("click", async () => {
        if (!confirm(`¿Estás seguro de que quieres eliminar el borrador "${story.title}"?`)) return;
        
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
      repairDisplayTextInElement(card);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => card.classList.add("is-visible"));
      });
    });
  } catch (err) {
    container.innerHTML = `<div style="color:red;padding:20px;border:1px solid red"><strong>Error en renderMyCuentos:</strong><br>${err.stack}</div>`;
  }
}


// Lógica de Validación de Desafíos
function normalizeTextForChallenge(text) {
  if (!text) return "";
  return String(text)
    .toLowerCase()
    .replace(/[\u00E1\u00E0\u00E4\u00E2]/g, "a")
    .replace(/[éèëê]/g, "e")
    .replace(/[\u00ED\u00EC\u00EF\u00EE]/g, "i")
    .replace(/[óòöô]/g, "o")
    .replace(/[úùüû]/g, "u")
    .replace(/[^\w\sñ]/gi, " ")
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
    console.info("No se pudieron cargar desafíos o títulos públicos.", error);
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
    forgedCharactersCount: 0,
    forgedHeroesCount: 0,
    forgedVillainsCount: 0,
    commentsMadeCount: 0,
    commentsReceivedCount: 0,
    ratingsGivenCount: 0,
    ratedStoryIds: [],
    challengeProgress: {},
    currentTitle: "",
    equippedTitle: "",
    pergaminsAvailable: 0,
    pergaminsTotalEarned: 0,
    pergaminsSpent: 0,
    pergaminTransactions: [],
    pergaminActionLedger: {},
    pergaminDailyLedger: {},
    ownedRewards: ["libro_historico_sepia"],
    equippedFrame: "",
    equippedBackground: "",
    equippedWritingDesk: "",
    equippedBadges: [],
    equippedTitleEffect: "",
    equippedMascot: "",
    equippedMagicBook: "libro_historico_sepia",
    mascotNames: {},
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
      const statsTargets = modularResources.statsQueries?.getStatsQueryForStudent
        ? modularResources.statsQueries.getStatsQueryForStudent(firestore, db, getCurrentQueryUser())
        : [firestore.doc(db, "studentStats", statsKey)];
      const statsDoc = statsTargets[0] ? await firestore.getDoc(statsTargets[0]) : null;
      if (statsDoc?.exists?.()) studentStats = { ...studentStats, ...statsDoc.data() };
    } catch (error) {
      console.info("No se pudo cargar el perfil de logros del estudiante.", error);
    }
  } else {
    studentStats = JSON.parse(localStorage.getItem("student_stats_" + statsKey) || JSON.stringify(studentStats));
  }

  state.studentStats = refreshStudentStatsFromStories(normalizeStudentStats(studentStats));
  persistStudentStats(state.studentStats);
  renderUserSummary();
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
  normalized.forgedCharactersCount = Number(normalized.forgedCharactersCount || 0);
  normalized.forgedHeroesCount = Number(normalized.forgedHeroesCount || 0);
  normalized.forgedVillainsCount = Number(normalized.forgedVillainsCount || 0);
  normalized.commentsMadeCount = Number(normalized.commentsMadeCount || 0);
  normalized.commentsReceivedCount = Number(normalized.commentsReceivedCount || 0);
  normalized.ratedStoryIds = Array.isArray(normalized.ratedStoryIds) ? normalized.ratedStoryIds : [];
  normalized.pergaminsAvailable = Math.max(0, Number(normalized.pergaminsAvailable || 0));
  normalized.pergaminsTotalEarned = Math.max(0, Number(normalized.pergaminsTotalEarned || 0));
  normalized.pergaminsSpent = Math.max(0, Number(normalized.pergaminsSpent || 0));
  normalized.pergaminTransactions = Array.isArray(normalized.pergaminTransactions) ? normalized.pergaminTransactions : [];
  normalized.pergaminActionLedger = normalized.pergaminActionLedger && typeof normalized.pergaminActionLedger === "object" ? normalized.pergaminActionLedger : {};
  const legacyRatedStoryIds = Object.keys(normalized.pergaminActionLedger)
    .filter(key => key.startsWith("rate:"))
    .map(key => key.slice(5));
  normalized.ratedStoryIds = [...new Set([...normalized.ratedStoryIds, ...legacyRatedStoryIds])];
  normalized.ratingsGivenCount = Math.max(Number(normalized.ratingsGivenCount || 0), normalized.ratedStoryIds.length);
  normalized.pergaminDailyLedger = normalized.pergaminDailyLedger && typeof normalized.pergaminDailyLedger === "object" ? normalized.pergaminDailyLedger : {};
  normalized.ownedRewards = Array.isArray(normalized.ownedRewards) ? normalized.ownedRewards : [];
  if (!normalized.ownedRewards.includes("libro_historico_sepia")) {
    normalized.ownedRewards.push("libro_historico_sepia");
  }
  normalized.equippedBadges = Array.isArray(normalized.equippedBadges) ? normalized.equippedBadges.slice(0, 3) : [];
  normalized.equippedTitle = normalized.equippedTitle || normalized.currentTitle || "";
  normalized.equippedFrame = normalized.equippedFrame || "";
  normalized.equippedBackground = normalized.equippedBackground || "";
  normalized.equippedWritingDesk = normalized.equippedWritingDesk || "";
  normalized.equippedTitleEffect = normalized.equippedTitleEffect || "";
  normalized.equippedMascot = normalized.equippedMascot || "";
  normalized.equippedMagicBook = normalized.equippedMagicBook || "libro_historico_sepia";
  normalized.mascotNames = normalized.mascotNames && typeof normalized.mascotNames === "object" && !Array.isArray(normalized.mascotNames)
    ? normalized.mascotNames
    : {};
  normalized.lastPergaminReward = normalized.lastPergaminReward || null;
  return normalized;
}

function getChallengeProgress(challenge, stats = state.studentStats || getEmptyStudentStats()) {
  const target = Math.max(Number(challenge.target || 1), 1);
  let current = 0;
  if (challenge.type === "oracle_uses") current = Number(stats.oracleUsesCount || 0);
  else if (challenge.type === "votes_received") current = Number(stats.totalVotesReceived || 0);
  else if (challenge.type === "stories_published") current = Number(stats.publishedStoriesCount || 0);
  else if (challenge.type === "characters_forged") current = Number(stats.forgedCharactersCount || 0);
  else if (challenge.type === "heroes_forged") current = Number(stats.forgedHeroesCount || 0);
  else if (challenge.type === "villains_forged") current = Number(stats.forgedVillainsCount || 0);
  else if (challenge.type === "comments_made") current = Number(stats.commentsMadeCount || 0);
  else if (challenge.type === "store_purchases") current = Number(stats.ownedRewards?.length || 0);
  else if (challenge.type === "pergamins_spent") current = Number(stats.pergaminsSpent || 0);
  else if (challenge.type === "pergamins_saved") current = Number(stats.pergaminsAvailable || 0);
  else if (challenge.type === "comments_received") current = Number(stats.commentsReceivedCount || 0);
  else if (challenge.type === "ratings_given") current = Number(stats.ratingsGivenCount || 0);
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
  const availableChallenges = getAvailableStudentChallenges();
  const defaultChallengesById = new Map(availableChallenges
    .filter(challenge => challenge.isDefaultChallenge)
    .map(challenge => [challenge.id, challenge]));
  const validCompletedIds = stats.completedChallengeIds.filter(challengeId => {
    const challenge = defaultChallengesById.get(challengeId);
    return !challenge || getChallengeProgress(challenge, stats).complete;
  });
  if (validCompletedIds.length !== stats.completedChallengeIds.length) {
    stats.completedChallengeIds = validCompletedIds;
    changed = true;
  }
  availableChallenges.forEach(challenge => {
    const progress = getChallengeProgress(challenge, stats);
    if (!progress.complete) return;
    if (!stats.completedChallengeIds.includes(challenge.id)) {
      stats.completedChallengeIds.push(challenge.id);
      changed = true;
    }
    if (challenge.rewardTitle && !stats.unlockedTitles.includes(challenge.rewardTitle)) {
      stats.unlockedTitles.push(challenge.rewardTitle);
      unlockedTitles.push(challenge.rewardTitle);
      changed = true;
    }
  });
  stats.completedChallengesCount = stats.completedChallengeIds.length;
  return { stats, changed, unlockedTitles };
}

function evaluateAllStudentTitleProgress(studentStats) {
  const evaluated = evaluateStudentChallengeCompletion(studentStats);
  const stats = evaluated.stats;
  const unlockedTitles = [...evaluated.unlockedTitles];
  (state.titleRules || [])
    .filter(rule => rule.status === "active")
    .sort((a, b) => Number(a.requiredCompletedChallenges) - Number(b.requiredCompletedChallenges))
    .forEach(rule => {
      if (stats.completedChallengesCount < Number(rule.requiredCompletedChallenges || 0)) return;
      if (stats.unlockedTitles.includes(rule.name)) return;
      stats.unlockedTitles.push(rule.name);
      unlockedTitles.push(rule.name);
    });
  if (!stats.currentTitle && stats.unlockedTitles.length) {
    stats.currentTitle = stats.unlockedTitles[stats.unlockedTitles.length - 1];
  }
  return { stats, changed: evaluated.changed || unlockedTitles.length > evaluated.unlockedTitles.length, unlockedTitles };
}

function refreshStudentStatsFromStories(studentStats = state.studentStats || getEmptyStudentStats()) {
  const stats = normalizeStudentStats(studentStats);
  const ownedStories = (state.stories || []).filter(story => isStoryOwnedByCurrentUser(story) && !story.deleted);
  stats.publishedStoriesCount = Math.max(stats.publishedStoriesCount, ownedStories.filter(story => (story.status || "published") !== "draft").length);
  stats.totalVotesReceived = Math.max(stats.totalVotesReceived, ownedStories.reduce((sum, story) => sum + Number(story.ratingCount || 0), 0));
  stats.oracleUsesCount = Math.max(stats.oracleUsesCount, ownedStories.reduce((sum, story) => sum + (Array.isArray(story.oracleResults) ? story.oracleResults.length : 0), 0));
  const publishedCharacters = ownedStories.flatMap(story => normalizeCharacterForges(story.characterForges, story.characterForge));
  stats.forgedCharactersCount = Math.max(stats.forgedCharactersCount, publishedCharacters.length);
  stats.forgedHeroesCount = Math.max(stats.forgedHeroesCount, publishedCharacters.filter(character => character.kind === "hero").length);
  stats.forgedVillainsCount = Math.max(stats.forgedVillainsCount, publishedCharacters.filter(character => character.kind === "villain").length);
  const authoredComments = (state.stories || []).flatMap(story => Array.isArray(story.comments) ? story.comments : [])
    .filter(comment => comment.authorId === getCurrentStudentId() || (!comment.authorId && comment.author === state.name));
  stats.commentsMadeCount = Math.max(stats.commentsMadeCount, authoredComments.length);
  stats.commentsReceivedCount = Math.max(
    stats.commentsReceivedCount,
    ownedStories.reduce((sum, story) => sum + (Array.isArray(story.comments) ? story.comments.length : 0), 0)
  );
  getAvailableStudentChallenges()
    .filter(challenge => challenge.type === "keyword" && challenge.keyword)
    .forEach(challenge => {
      const keyword = normalizeTextForChallenge(challenge.keyword);
      const hits = ownedStories.filter(story => normalizeTextForChallenge(`${story.title || ""} ${story.body || ""}`).includes(keyword)).length;
      stats.challengeProgress[challenge.id] = Math.max(Number(stats.challengeProgress[challenge.id] || 0), hits);
    });
  if (state.firebase && !isClientEconomyFallbackAllowed()) {
    return stats;
  }
  return evaluateAllStudentTitleProgress(stats).stats;
}

async function persistStudentStats(stats = state.studentStats) {
  const statsKey = getCurrentStudentStatsKey();
  if (!statsKey || !stats) return;
  state.studentStats = normalizeStudentStats(stats);
  if (state.firebase) {
    if (!isClientEconomyFallbackAllowed()) {
      return;
    }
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

async function recordCharacterForgeProgress(character) {
  if (!isStudentRole() || !character) return;
  const before = new Set(state.studentStats?.completedChallengeIds || []);
  let stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  stats.forgedCharactersCount += 1;
  if (character.kind === "villain") stats.forgedVillainsCount += 1;
  else stats.forgedHeroesCount += 1;

  const evaluated = evaluateStudentChallengeCompletion(stats);
  stats = evaluated.stats;
  const unlockedTitles = [...evaluated.unlockedTitles];
  (state.titleRules || [])
    .filter(rule => rule.status === "active")
    .sort((a, b) => Number(a.requiredCompletedChallenges) - Number(b.requiredCompletedChallenges))
    .forEach(rule => {
      if (stats.completedChallengesCount < Number(rule.requiredCompletedChallenges || 0)) return;
      if (stats.unlockedTitles.includes(rule.name)) return;
      stats.unlockedTitles.push(rule.name);
      unlockedTitles.push(rule.name);
    });
  if (!stats.currentTitle && stats.unlockedTitles.length) {
    stats.currentTitle = stats.unlockedTitles[stats.unlockedTitles.length - 1];
  }
  stats.lastUpdated = new Date().toISOString();
  await persistStudentStats(stats);
  renderUserSummary();
  renderStudentAchievementProfile();

  const newlyCompletedIds = stats.completedChallengeIds.filter(id => !before.has(id));
  for (const challengeId of newlyCompletedIds) {
    if (state.firebase && modularResources.pergaminsService?.completeChallenge) {
      try {
        await modularResources.pergaminsService.completeChallenge(state.firebase, { challengeId });
        await loadStudentStats();
      } catch (error) {
        console.info("No se pudo completar el desafio de la Forja con backend.", error);
      }
    } else {
      await addPergaminTransaction({
        type: "earn",
        amount: 60,
        reason: "Desafio de la Forja completado",
        message: "Ganaste 60 pergaminos por avanzar en Heroes y villanos.",
        actionKey: `challenge:${challengeId}`
      });
    }
  }
  [...new Set(unlockedTitles)].forEach(showTitleUnlockCard);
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

async function saveTeacherStorePreviewStatsToCloud(stats) {
  if (!state.firebase || !state.email || !hasStaffPermissions()) return;
  const { firestore } = state.firebase;
  const db = firestore.getFirestore();
  try {
    await firestore.setDoc(firestore.doc(db, "users", state.email), {
      staffStorePreview: normalizeStudentStats(stats),
      updatedAt: firestore.serverTimestamp()
    }, { merge: true });
  } catch (error) {
    console.info("No se pudo guardar personalización docente en Firebase.", error);
  }
}

function persistTeacherStorePreviewStats(stats) {
  state.teacherStorePreview = normalizeStudentStats(stats);
  localStorage.setItem(getTeacherStorePreviewKey(), JSON.stringify(state.teacherStorePreview));
  saveTeacherStorePreviewStatsToCloud(state.teacherStorePreview);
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
  if (length < 600) return { amount: 20, tier: 1, length };
  if (length < 1000) return { amount: 40, tier: 2, length };
  if (length < 1500) return { amount: 70, tier: 3, length };
  if (length < 2500) return { amount: 100, tier: 4, length };
  return { amount: 140, tier: 5, length };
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

async function addPergaminTransaction({ type = "earn", amount = 0, reason = "", message = "", relatedStoryId = "", actionKey = "", dailyAction = "", dailyLimit = Infinity, studentId = getCurrentStudentId(), studentName = state.name || "Estudiante", silent = false, source = "", sourceId = "", gameId = "", fingerprint = "", commentText = "" }) {
  if (!isStudentRole() || !studentId || !amount) return false;
  let stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  if (actionKey && stats.pergaminActionLedger[actionKey]) return false;
  if (dailyAction && !canUseDailyPergaminReward(stats, dailyAction, dailyLimit)) return false;

  if (modularResources.pergaminsService?.canApplyPergaminTransaction
    && !modularResources.pergaminsService.canApplyPergaminTransaction(stats, { type, amount, actionKey })) {
    return false;
  }

  if (type === "earn"
    && state.firebase
    && studentId === getCurrentStudentId()
    && modularResources.pergaminsService?.requestPergaminAward) {
    try {
      const result = await modularResources.pergaminsService.requestPergaminAward(state.firebase, {
        source,
        sourceId: sourceId || relatedStoryId,
        relatedStoryId,
        actionKey,
        gameId,
        fingerprint,
        commentText
      });
      if (result?.duplicate) return false;
      await loadStudentStats();
      renderUserSummary();
      renderStudentAchievementProfile();
      renderClubStore();
      if (!silent) showPergaminToast(message || `Ganaste ${Math.abs(amount)} 📜 Pergaminos.`);
      return true;
    } catch (error) {
      console.info("Economía segura no disponible.", error);
      if (!isClientEconomyFallbackAllowed()) return false;
    }
  }

  if (state.firebase && !isClientEconomyFallbackAllowed()) return false;

  if (dailyAction) incrementDailyPergaminReward(stats, dailyAction);

  let transaction;
  if (modularResources.pergaminsService?.applyPergaminTransaction) {
    const result = modularResources.pergaminsService.applyPergaminTransaction(stats, {
      type,
      amount,
      reason,
      message,
      relatedStoryId,
      actionKey,
      studentId,
      studentName
    });
    stats = result.stats;
    transaction = result.transaction;
  } else {
    const signedAmount = type === "spend" ? -Math.abs(amount) : Math.abs(amount);
    if (type === "spend" && stats.pergaminsAvailable < Math.abs(amount)) return false;
    stats.pergaminsAvailable += signedAmount;
    if (type === "earn") stats.pergaminsTotalEarned += Math.abs(amount);
    if (type === "spend") stats.pergaminsSpent += Math.abs(amount);
    if (actionKey) stats.pergaminActionLedger[actionKey] = true;
    transaction = {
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
  }
  const titleProgress = evaluateAllStudentTitleProgress(stats);
  stats = titleProgress.stats;
  state.studentStats = stats;
  renderUserSummary();
  await persistStudentStats(stats);
  renderStudentAchievementProfile();
  renderClubStore();
  titleProgress.unlockedTitles.forEach(showTitleUnlockCard);
  if (!silent) showPergaminToast(message || `${type === "earn" ? "Ganaste" : "Usaste"} ${Math.abs(amount)} 📜 Pergaminos.`);
  return true;
}

async function addPergaminTransactionForStudent(studentId, transaction) {
  if (!studentId || !transaction?.amount) return false;
  if (studentId === getCurrentStudentId() && isStudentRole()) {
    return addPergaminTransaction(transaction);
  }
  if (!state.firebase) return false;
  if (!isClientEconomyFallbackAllowed()) return false;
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
  const title = cleanDisplayText(options.title || (type === "spend" ? "Recompensa adquirida" : "Movimiento del Club"));
  const icon = options.icon || (type === "title" ? "&#127942;" : type === "spend" ? "&#127873;" : "&#128220;");
  showRewardCelebration({ title, message: cleanDisplayText(message), icon, type, actionLabel: options.actionLabel, onAction: options.onAction });
}

function showRewardCelebration({ title = "Recompensa del Club", message = "", icon = "&#127873;", type = "pergamin", actionLabel = "", onAction = null } = {}) {
  if (!message) return;
  title = cleanDisplayText(title);
  message = cleanDisplayText(message);
  actionLabel = cleanDisplayText(actionLabel);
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
      <div class="reward-orbits" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
        <span></span><span></span><span></span><span></span>
      </div>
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
  overlay.__rewardTimer = window.setTimeout(close, 2000);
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
    reason: "Publicación de cuento",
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
    amount: 50,
    reason: "Mejora tras retroalimentación",
    message: "Ganaste 50 📜 Pergaminos por mejorar un cuento después de recibir retroalimentación.",
    relatedStoryId: previousFeedbackStory.id || story.id || "",
    actionKey: `improve:${previousFeedbackStory.id || normalizedTitle}`
  });
}

async function awardDraftPergamins(draft) {
  if (!isStudentRole() || !draft?.body || String(draft.body).trim().length < 120) return false;
  if (hasArtificialRepetition(draft.body)) return false;
  return addPergaminTransaction({
    type: "earn",
    amount: 6,
    reason: "Borrador válido guardado",
    message: "Ganaste 6 📜 Pergaminos por guardar un borrador válido.",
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
    amount: 10,
    reason: "Revisión de ortografía",
    message: "Ganaste 10 📜 Pergaminos por revisar ortografía antes de publicar.",
    actionKey: `spell:${getTodayKey()}:${getStoryTextFingerprint(els.storyBody?.value || "").slice(0, 40)}`,
    source: "spellCheck",
    fingerprint: getStoryTextFingerprint(els.storyBody?.value || "").slice(0, 80),
    dailyAction: "spell_check",
    dailyLimit: PERGAMIN_LIMITS.spell_check
  });
}

async function awardPublishedStoryOraclePergamins(story) {
  if (!isStudentRole() || !story) return false;
  const oracleUses = Array.isArray(story.oracleResults) ? story.oracleResults.length : 0;
  if (!oracleUses) return false;
  const amount = oracleUses * 10;
  return addPergaminTransaction({
    type: "earn",
    amount,
    reason: "Oráculo utilizado en cuento publicado",
    message: `Ganaste ${amount} 📜 Pergaminos por los ${oracleUses} uso${oracleUses === 1 ? "" : "s"} del Oráculo en tu cuento publicado.`,
    relatedStoryId: story.id || "",
    actionKey: `oracle-publish:${story.id || getStoryTextFingerprint(story.body || "")}`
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
      amount: 8,
      reason: "Lectura completa de cuento",
      message: "Ganaste 8 📜 Pergaminos por leer un cuento completo.",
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
  const letters = clean.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ]/g, "");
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
  if (challenge.type === "characters_forged") return progress.complete ? "Completado" : `Faltan ${progress.remaining} personaje${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "heroes_forged") return progress.complete ? "Completado" : `Faltan ${progress.remaining} heroe${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "villains_forged") return progress.complete ? "Completado" : `Faltan ${progress.remaining} villano${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "comments_made") return progress.complete ? "Completado" : `Faltan ${progress.remaining} comentario${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "store_purchases") return progress.complete ? "Completado" : `Faltan ${progress.remaining} compra${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "pergamins_spent") return progress.complete ? "Completado" : `Faltan gastar ${progress.remaining} Pergaminos`;
  if (challenge.type === "pergamins_saved") return progress.complete ? "Completado" : `Faltan ahorrar ${progress.remaining} Pergaminos`;
  if (challenge.type === "comments_received") return progress.complete ? "Completado" : `Faltan recibir ${progress.remaining} comentario${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "ratings_given") return progress.complete ? "Completado" : `Faltan puntuar ${progress.remaining} cuento${progress.remaining === 1 ? "" : "s"}`;
  if (challenge.type === "keyword") return progress.complete ? "Completado" : getKeywordRequirementLabel(challenge);
  return progress.complete ? "Completado" : `Falta completar el desaf\u00edo`;
}

function getKeywordValues(source = {}) {
  const criteria = source.criteria && typeof source.criteria === "object" ? source.criteria : {};
  return [
    source.keyword,
    source.requiredKeyword,
    criteria.keyword,
    criteria.requiredKeyword,
    source.keywords,
    source.requiredKeywords,
    criteria.keywords,
    criteria.requiredKeywords
  ]
    .flatMap(value => Array.isArray(value) ? value : String(value || "").split(","))
    .map(value => cleanDisplayText(value).trim())
    .filter(Boolean);
}

function getKeywordRequirementLabel(source = {}) {
  const keywords = [...new Set(getKeywordValues(source))];
  if (keywords.length === 1) return `Palabra clave requerida: ${keywords[0]}`;
  if (keywords.length > 1) return `Palabras clave requeridas: ${keywords.join(", ")}`;
  return "Falta usar la palabra clave";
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

function hasRequiredStoreReward(reward, stats = state.studentStats || getEmptyStudentStats()) {
  if (!reward.requiredReward) return true;
  return (stats.ownedRewards || []).includes(reward.requiredReward);
}

function getRewardState(reward, stats = state.studentStats || getEmptyStudentStats()) {
  if (hasStaffPermissions()) {
    return isRewardEquipped(reward, stats) ? "equipped" : "teacher_unlocked";
  }
  const owned = stats.ownedRewards.includes(reward.id);
  if (owned && isRewardEquipped(reward, stats)) return "equipped";
  if (owned) return "owned";
  if (!hasRequiredRewardTitle(reward, stats)) return "locked";
  if (!hasRequiredStoreReward(reward, stats)) return "locked";
  if (stats.pergaminsAvailable < reward.cost) return "insufficient";
  return "available";
}

function isRewardEquipped(reward, stats = state.studentStats || getEmptyStudentStats()) {
  if (reward.category === "frame") return stats.equippedFrame === reward.id;
  if (reward.category === "background") return stats.equippedBackground === reward.id;
  if (reward.category === "desk_theme") return stats.equippedWritingDesk === reward.id;
  if (reward.category === "title_effect") return stats.equippedTitleEffect === reward.id;
  if (reward.category === "mascot") return stats.equippedMascot === reward.id;
  if (reward.category === "magic_book") return stats.equippedMagicBook === reward.id;
  return false;
}

function getRewardStateLabel(stateName) {
  return ({
    teacher_unlocked: "Desbloqueado por defecto",
    equipped: "Equipado",
    owned: "Comprada",
    locked: "Bloqueada por requisito",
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
  const selectedCategoryInfo = CLUB_STORE_CATEGORIES.find(([id]) => id === selectedCategory);
  const categoryDescription = selectedCategory !== "all" && selectedCategoryInfo?.[2]
    ? `<p class="store-category-description">${escapeHtml(selectedCategoryInfo[2])}</p>`
    : "";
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
    ${categoryDescription}
    <div class="store-reward-grid">${cards}</div>
    ${history}
  `;
  repairDisplayTextInElement(els.clubStoreContent);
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
    stats.equippedBackground ? `profile-bg-${stats.equippedBackground}` : ""
  ].filter(Boolean).join(" ");
}

function applyRewardPageBackground(stats = state.studentStats || getEmptyStudentStats()) {
  const targets = [
    els.createView,
    els.feedView,
    els.myCuentosView,
    els.storeView,
    els.gamesView,
    els.docenteView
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
  const mascot = CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedMascot && reward.category === "mascot");
  const classList = getProfileRewardClassList(stats);
  const frameLabel = frame ? `${escapeDisplayText(frame.emoji)} ${escapeDisplayText(frame.name)}` : "🖼️ Sin marco equipado";
  const backgroundLabel = background ? `${escapeDisplayText(background.emoji)} ${escapeDisplayText(background.name)}` : "🎨 Sin fondo equipado";
  const deskThemeLabel = deskTheme ? `${escapeDisplayText(deskTheme.emoji)} ${escapeDisplayText(deskTheme.name)}` : "✍️ Sin mesa equipada";
  const previewTitle = renderTitleAchievementBadge(state.studentStats?.currentTitle || "Escritor del Club", stats.equippedTitleEffect || "");
  const effectLabel = effect ? `${escapeDisplayText(effect.emoji)} ${escapeDisplayText(effect.name)}` : "✨ Sin insignia equipada";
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
        <strong>${previewTitle}</strong>
      </div>
      <div class="profile-reward-list">
        <span class="profile-reward-chip">${frame ? `${frame.emoji} ${escapeHtml(frame.name)}` : "🖼️ Sin marco equipado"}</span>
        <span class="profile-reward-chip">${background ? `${background.emoji} ${escapeHtml(background.name)}` : "🎨 Sin fondo equipado"}</span>
        <span class="profile-reward-chip">${deskTheme ? `${deskTheme.emoji} ${escapeHtml(deskTheme.name)}` : "✍️ Sin mesa equipada"}</span>
        <span class="profile-reward-chip">${effect ? `${effect.emoji} ${escapeHtml(effect.name)}` : "✨ Sin insignia equipada"}</span>
        <span class="profile-reward-chip">${mascot ? `${mascot.emoji} ${escapeHtml(getMascotDisplayName(mascot, stats))}` : "🐾 Sin mascota equipada"}</span>
      </div>
    </section>
  `;
}

function renderWritingDeskPreview(stats = state.studentStats || getEmptyStudentStats()) {
  const deskTheme = stats?.equippedWritingDesk || "";
  return `
    <section class="editor-section store-writing-desk-preview ${deskTheme ? `writing-desk-theme desk-theme-${deskTheme}` : ""}" aria-label="Vista previa de mesa de escritura">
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

function renderStoryFramePreview(stats = state.studentStats || getEmptyStudentStats(), reward = null) {
  const frameId = stats?.equippedFrame || reward?.id || "";
  return `
    <article class="story-card story-card-personalized story-frame-${escapeHtml(frameId)} store-story-preview-card is-visible" tabindex="-1" aria-label="Cuento de ejemplo con marco">
        <div class="story-card-header">
          <div>
            <h3>La llave del patio secreto</h3>
            <p class="story-meta">Autor/a: Estudiante del Club <span class="story-author-title title-style-creative">${renderTitleWithEquippedEmoji("Escritor del Club", stats?.equippedTitleEffect || "")}</span></p>
          </div>
          <span class="status-badge" data-status="published">Publicado</span>
        </div>
        <dl class="story-admin-meta">
          <div><dt>Curso</dt><dd>5° Básico A</dd></div>
          <div><dt>Fecha</dt><dd>17 jun 2026</dd></div>
          <div><dt>Votos</dt><dd>12</dd></div>
        </dl>
        <div class="story-score-row">
          <div class="stars-display readonly-stars" aria-label="Votos del cuento">${renderStars(4.5)}</div>
          <span class="rating-summary">4.5/5 · 12 votos</span>
        </div>
        <p class="store-story-preview-text">Al abrir la llave, el patio de la escuela se convirtió en un mapa brillante. Cada paso revelaba una pista nueva y una promesa: el cuento apenas comenzaba.</p>
    </article>
  `;
}

function renderInsigniaPreview(stats = state.studentStats || getEmptyStudentStats()) {
  const title = renderTitleAchievementBadge(state.studentStats?.currentTitle || "Escritor del Club", stats.equippedTitleEffect || "");
  return `
    <section class="store-insignia-preview" aria-label="Vista previa de insignia">
      <span>Título equipado</span>
      <strong>${title}</strong>
    </section>
  `;
}

function renderRewardCard(reward, stats) {
  const stateName = getRewardState(reward, stats);
  const isUnowned = ["available", "locked", "insufficient"].includes(stateName);
  const canBuy = stateName === "available";
  const canEquip = ["owned", "teacher_unlocked"].includes(stateName);
  const isEquipped = stateName === "equipped";
  const requiredReward = reward.requiredReward ? CLUB_STORE_REWARDS.find(item => item.id === reward.requiredReward) : null;
  const requirement = reward.requiredTitle
    ? `<small>Requiere título: ${escapeHtml(reward.requiredTitle)}</small>`
    : requiredReward
      ? `<small>Requiere evolución anterior: ${escapeHtml(requiredReward.name)}</small>`
      : `<small>Disponible para estudiantes</small>`;
  const action = isEquipped
    ? `<button class="secondary-button compact-button" type="button" disabled>Equipado</button>`
    : canEquip
      ? `<button class="primary-button compact-button" type="button" data-equip-reward="${reward.id}">Equipar</button>`
      : `<button class="primary-button compact-button" type="button" data-buy-reward="${reward.id}" ${canBuy ? "" : "disabled"}>Comprar</button>`;
  return `
    <article class="reward-card reward-${stateName} ${isUnowned ? "reward-unowned" : ""} reward-category-${reward.category} reward-id-${reward.id}">
      ${isUnowned ? `
        <div class="reward-lock-overlay" aria-hidden="true">
          <span class="reward-chain reward-chain-forward">&#9939;&#65039; &#9939;&#65039; &#9939;&#65039; &#9939;&#65039; &#9939;&#65039;</span>
          <span class="reward-chain reward-chain-backward">&#9939;&#65039; &#9939;&#65039; &#9939;&#65039; &#9939;&#65039; &#9939;&#65039;</span>
          <span class="reward-lock">&#128274;</span>
        </div>
      ` : ""}
      <div class="reward-emoji" aria-hidden="true">${reward.category === "mascot" ? `<img src="${escapeHtml(reward.asset)}" alt="" />` : reward.emoji}</div>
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
  if (reward.category === "mascot") previewStats.equippedMascot = reward.id;
  if (reward.category === "magic_book") previewStats.equippedMagicBook = reward.id;

  return previewStats;
}

const BACKGROUND_PREVIEW_IMAGES = Object.freeze({
  fondo_cuaderno: "assets/fondos/fondo-cuaderno-clasico.png",
  fondo_biblioteca_magica: "assets/fondos/fondo-biblioteca-magica.png",
  fondo_castillo: "assets/fondos/fondo-castillo-misterioso.png",
  fondo_galaxia: "assets/fondos/fondo-galaxia-narrativa.png",
  fondo_bosque_cuentos: "assets/fondos/fondo-bosque-cuentos.png",
  fondo_mundo_legendario: "assets/fondos/fondo-mundo-legendario.png",
  fondo_laboratorio_magico: "assets/fondos/Laboratorio-magico.png",
  fondo_pista_hotweels: "assets/fondos/pista-de-hotweels.png",
  fondo_mundo_barbie: "assets/fondos/mundo-barbie.png",
  fondo_escuela_futbol: "assets/fondos/escuela-de-futbol.png",
  fondo_planeta_rotblox: "assets/fondos/planeta-de-rotblox.png",
  fondo_mundo_minecraft: "assets/fondos/mundo-de-minecraft.png"
});

function renderBackgroundImagePreview(reward) {
  const imagePath = BACKGROUND_PREVIEW_IMAGES[reward.id];
  if (!imagePath) return "";
  return `
    <figure class="store-background-image-preview">
      <img src="${escapeHtml(imagePath)}" alt="${escapeHtml(reward.name)}" />
    </figure>
  `;
}

function renderMascotPreview(reward) {
  return `
    <section class="store-mascot-preview" aria-label="Vista previa de ${escapeHtml(reward.name)}">
      <model-viewer class="store-mascot-model" src="${escapeHtml(reward.modelAsset)}" poster="${escapeHtml(reward.asset)}" alt="${escapeHtml(reward.name)} en 3D" camera-controls autoplay animation-name="idle" interaction-prompt="auto" shadow-intensity="1" exposure="1.05"></model-viewer>
      <div>
        <span>Mascota 3D interactiva</span>
        <strong>${escapeHtml(reward.name)}</strong>
        <p>${escapeHtml(reward.description)}</p>
        <div class="pet-animation-controls" aria-label="Animaciones de ${escapeHtml(reward.name)}">
          <button type="button" class="secondary-button compact-button" data-pet-animation="walk">Caminar</button>
          <button type="button" class="secondary-button compact-button" data-pet-animation="run">Correr</button>
          <button type="button" class="secondary-button compact-button" data-pet-animation="eat">Comer</button>
          <button type="button" class="secondary-button compact-button" data-pet-animation="dance">Bailar</button>
          <button type="button" class="secondary-button compact-button" data-pet-animation="gesture-positive">Saludar</button>
        </div>
      </div>
    </section>
  `;
}

function bindMascotPreviewControls() {
  const model = els.storePreviewContent?.querySelector("model-viewer");
  if (!model) return;
  els.storePreviewContent.querySelectorAll("[data-pet-animation]").forEach(button => {
    button.addEventListener("click", () => {
      model.animationName = button.dataset.petAnimation || "idle";
      model.play?.();
    });
  });
  model.addEventListener("finished", () => {
    model.animationName = "idle";
    model.play?.();
  });
}

const MAGIC_BOOK_PREVIEW_STORY = Object.freeze({
  title: "La biblioteca que despertó",
  author: "Explorador del Club",
  pages: [
    "Una tarde, Luna encontró una llave dorada escondida entre las páginas de un cuaderno.",
    "La llave abrió una puerta diminuta detrás del último estante de la biblioteca.",
    "Al cruzarla, los libros comenzaron a susurrar historias que todavía no habían sido escritas.",
    "Un pequeño dragón de tinta le pidió ayuda para encontrar el final de su aventura.",
    "Luna siguió un camino de letras brillantes hasta llegar a un castillo hecho de papel.",
    "Allí descubrió que el final perdido estaba guardado dentro de su propia imaginación.",
    "Tomó una pluma, respiró profundo y escribió una escena llena de valor y amistad.",
    "El dragón sonrió mientras las palabras nuevas iluminaban todas las ventanas del castillo.",
    "Cuando Luna regresó, la biblioteca parecía normal, pero la llave seguía en su bolsillo.",
    "Desde ese día supo que cada cuento es una puerta esperando a que alguien la abra."
  ]
});

async function renderMagicBookPreview(reward) {
  const response = await fetch(reward.asset);
  if (!response.ok) throw new Error("No se pudo cargar la vista previa del libro mágico.");
  const templateHtml = await response.text();
  const replacements = [
    { token: "{{TITULO}}", value: MAGIC_BOOK_PREVIEW_STORY.title },
    { token: "{{SUBTITULO}}", value: `Por ${MAGIC_BOOK_PREVIEW_STORY.author}` },
    { token: "{{INSTRUCCION}}", value: "Usa los botones para explorar este libro de ejemplo" }
  ];

  MAGIC_BOOK_PREVIEW_STORY.pages.forEach((pageText, index) => {
    const pageNumber = index + 1;
    replacements.push(
      { token: `{{TITULO_PAGINA_${pageNumber}}}`, value: `Página ${pageNumber}` },
      { token: `{{INFO_PAGINA_${pageNumber}}}`, value: pageText, templateLiteral: true, htmlContent: true }
    );
  });

  replacements.push(
    { token: "{{TITULO_CONTRAPORTADA}}", value: "¡Fin de la vista previa! 📖" },
    {
      token: "{{INFO_CONTRAPORTADA}}",
      value: "Este texto de demostración permite revisar el diseño, la lectura y la navegación antes de equipar el libro."
    }
  );

  return fillMagicBookTemplate(templateHtml, replacements);
}

async function openStoreRewardPreview(rewardId) {
  const reward = CLUB_STORE_REWARDS.find(item => item.id === rewardId && item.isActive !== false);
  if (!reward || !els.storePreviewDialog || !els.storePreviewContent) return;
  const isBackgroundPreview = reward.category === "background";
  els.storePreviewDialog.classList.toggle("background-only-preview", isBackgroundPreview);
  els.storePreviewDialog.classList.toggle("magic-book-preview", reward.category === "magic_book");
  els.storePreviewDialog.classList.toggle("compact-reward-preview", !isBackgroundPreview && reward.category !== "magic_book");
  els.storePreviewDialog.dataset.previewCategory = reward.category;
  if (isBackgroundPreview) {
    if (els.storePreviewTitle) els.storePreviewTitle.textContent = reward.name;
    els.storePreviewContent.innerHTML = renderBackgroundImagePreview(reward);
    els.storePreviewDialog.showModal();
    setTimeout(() => els.closeStorePreviewBtn?.focus(), 0);
    return;
  }

  if (reward.category === "magic_book") {
    if (els.storePreviewTitle) els.storePreviewTitle.textContent = reward.name;
    els.storePreviewContent.innerHTML = `<div class="magic-book-preview-loading">Preparando libro de ejemplo…</div>`;
    els.storePreviewDialog.showModal();
    try {
      const previewHtml = await renderMagicBookPreview(reward);
      els.storePreviewContent.innerHTML = `
        <iframe class="store-magic-book-frame" title="Vista previa de ${escapeHtml(reward.name)}"></iframe>
      `;
      const frame = els.storePreviewContent.querySelector(".store-magic-book-frame");
      if (frame) frame.srcdoc = previewHtml;
    } catch (error) {
      console.error("Error cargando vista previa del libro mágico", error);
      els.storePreviewContent.innerHTML = `
        <div class="empty-state">
          <strong>No se pudo cargar la vista previa.</strong>
          <p>Intenta abrirla nuevamente.</p>
        </div>
      `;
    }
    setTimeout(() => els.closeStorePreviewBtn?.focus(), 0);
    return;
  }

  const previewStats = getPreviewStatsForReward(reward);
  if (els.storePreviewTitle) els.storePreviewTitle.textContent = reward.name;
  const previewMarkup = reward.category === "mascot"
    ? renderMascotPreview(reward)
    : reward.category === "desk_theme"
    ? renderWritingDeskPreview(previewStats)
    : reward.category === "frame"
      ? renderStoryFramePreview(previewStats, reward)
      : renderInsigniaPreview(previewStats);

  els.storePreviewContent.innerHTML = previewMarkup;
  els.storePreviewDialog.showModal();
  if (reward.category === "mascot") bindMascotPreviewControls();
  setTimeout(() => els.closeStorePreviewBtn?.focus(), 0);
}

function getRewardCategoryLabel(category) {
  if (category === "frame") return "Marco";
  if (category === "background") return "Fondo";
  if (category === "desk_theme") return "Mesa de escritura";
  if (category === "title_effect") return "Insignia";
  if (category === "mascot") return "Mascota";
  return "Recompensa";
}

const PET_SPEECH_STYLES = Object.freeze({
  beaver: { call: "¡A construir!", place: "la orilla del río", way: "con paciencia de castor", talent: "un dique de aplausos" },
  bee: { call: "¡Bzz, bzz!", place: "el jardín de las ideas", way: "zumbando entre palabras", talent: "una danza de colmena" },
  bunny: { call: "¡Orejas atentas!", place: "la madriguera de los cuentos", way: "a pequeños saltos", talent: "un salto de alegría" },
  cat: { call: "¡Miau, qué intriga!", place: "mi rincón junto a los libros", way: "con curiosidad felina", talent: "un ronroneo de aprobación" },
  caterpillar: { call: "¡Paso a pasito!", place: "la hoja más verde", way: "sin apurar la transformación", talent: "una vuelta de oruguita" },
  chick: { call: "¡Pío, pío!", place: "el nido de las historias", way: "picoteando ideas brillantes", talent: "un aleteo feliz" },
  cow: { call: "¡Muuuuy buena idea!", place: "la pradera de los relatos", way: "con calma y buen ritmo", talent: "un mugido de celebración" },
  crab: { call: "¡Pinzas preparadas!", place: "la playa de las palabras", way: "de lado hacia una gran idea", talent: "un baile de pinzas" },
  deer: { call: "¡Escucha el bosque!", place: "el sendero entre los árboles", way: "con pasos suaves y atentos", talent: "un salto elegante" },
  dog: { call: "¡Guau, vamos!", place: "el parque de las aventuras", way: "siguiendo el rastro de cada idea", talent: "una cola llena de aplausos" },
  elephant: { call: "¡Una idea enorme!", place: "la sabana de la memoria", way: "sin olvidar ningún detalle", talent: "un trompetazo de alegría" },
  fish: { call: "¡Burbujas de inspiración!", place: "el océano de los cuentos", way: "nadando entre frases", talent: "una pirueta acuática" },
  fox: { call: "¡Astucia en marcha!", place: "el bosque de los secretos", way: "siguiendo pistas entre palabras", talent: "una reverencia de zorro" },
  giraffe: { call: "¡Miremos más alto!", place: "la copa de los árboles", way: "con una mirada de gran altura", talent: "un saludo desde las nubes" },
  hog: { call: "¡Hocico a la aventura!", place: "el sendero del bosque", way: "rastreando ideas escondidas", talent: "una carrera de celebración" },
  koala: { call: "¡Abrazo de ideas!", place: "mi eucalipto literario", way: "con calma de koala", talent: "un abrazo de felicitación" },
  lion: { call: "¡Que ruja tu historia!", place: "la sabana de las leyendas", way: "con valentía de león", talent: "un rugido de triunfo" },
  monkey: { call: "¡Una idea de rama en rama!", place: "la selva de los relatos", way: "saltando entre ocurrencias", talent: "una pirueta de aplausos" },
  panda: { call: "¡Pausa, bambú e imaginación!", place: "el bosque de bambú", way: "con ternura y constancia", talent: "una voltereta tranquila" },
  parrot: { call: "¡Que se escuche tu cuento!", place: "la rama más colorida", way: "repitiendo solo las mejores ideas", talent: "un aleteo de colores" },
  penguin: { call: "¡Deslicémonos a escribir!", place: "la biblioteca de hielo", way: "con equilibrio de pingüino", talent: "un baile sobre el hielo" },
  pig: { call: "¡Oinc, oinc, qué historia!", place: "la granja de la imaginación", way: "husmeando palabras divertidas", talent: "una vuelta de alegría" },
  polar: { call: "¡Una idea fresca!", place: "el reino de la nieve", way: "con paciencia de oso polar", talent: "un gran abrazo nevado" },
  tiger: { call: "¡Rayas de inspiración!", place: "la selva de las historias", way: "con energía de tigre", talent: "un salto poderoso" }
});

const MASCOT_CONTEXT_PHRASE_BUILDERS = Object.freeze({
  inicio: [
    style => `${style.call} Estoy listo para acompañarte desde ${style.place}.`,
    style => `Antes de empezar, respira y mira tus ideas ${style.way}.`,
    style => `Hoy puede nacer una aventura que merezca ${style.talent}.`
  ],
  tipoEscritura: [
    style => `${style.call} Elige un tipo de escritura y yo preparo mi mejor compañía.`,
    style => `Mira las opciones ${style.way}; cada una abre una puerta distinta.`,
    style => `Si no sabes por cuál partir, escucha la idea que llega desde ${style.place}.`
  ],
  escritura: [
    (style, context) => `${style.call} En ${context.modeLabel} conviene avanzar frase por frase.`,
    (style, context) => `Estoy leyendo desde ${style.place}; tu ${context.modeLabel.toLowerCase()} ya puede tomar forma.`,
    (style, context) => `Escribe ${style.way}; cuando cierres esta parte habrá ${style.talent}.`
  ],
  colaborativo: [
    style => `${style.call} Lee lo anterior y conecta tu turno con cuidado.`,
    style => `En una historia compartida, cada idea avanza mejor ${style.way}.`,
    style => `Aporta tu parte sin resolverlo todo todavía; el equipo también merece ${style.talent}.`
  ],
  biblioteca: [
    style => `${style.call} La Biblioteca guarda voces distintas; lee con atención.`,
    style => `Paseo por ${style.place} buscando cuentos que inspiren nuevas ideas.`,
    style => `Comentar con respeto también es escribir ${style.way}.`
  ],
  misCuentos: [
    style => `${style.call} Aquí están tus cuentos, tus avances y tus próximos desafíos.`,
    style => `Revisar lo que ya escribiste muestra cuánto creciste ${style.way}.`,
    style => `Cada historia tuya suma motivos para ${style.talent}.`
  ],
  tienda: [
    style => `${style.call} Mira la tienda con calma y elige algo que sientas tuyo.`,
    style => `Tus Pergaminos vienen de tu esfuerzo; gastarlos también merece pensar ${style.way}.`,
    style => `Desde ${style.place} yo elegiría una recompensa que celebre tu voz.`
  ],
  juegos: [
    style => `${style.call} Jugar también puede despertar ideas para escribir.`,
    style => `Prueba un desafío y vuelve con una chispa nueva desde ${style.place}.`,
    style => `Si ganas o pierdes, observa la aventura ${style.way} y transfórmala en cuento.`
  ],
  miNivel: [
    style => `${style.call} Tu nivel muestra el camino que ya recorriste.`,
    style => `Cada logro crece ${style.way}, igual que una historia bien cuidada.`,
    style => `Mira tus avances: desde ${style.place} ya estoy preparando ${style.talent}.`
  ],
  docente: [
    style => `${style.call} Aquí puedes organizar grupos, revisar avances y cuidar el ritmo del curso.`,
    style => `Desde ${style.place} veo quién necesita una pista y quién ya va ${style.way}.`,
    style => `Cuando un curso escribe junto, la sala completa merece ${style.talent}.`
  ]
});

function getMascotSpeechContextKey() {
  const route = state.currentRoute || String(location.hash || "").replace("#", "") || "crear";
  const view = state.currentView || resolveRoute(route).view;
  if (view === "crear" && route === "escritura" && els.createView?.classList.contains("choosing-writing-mode")) return "tipoEscritura";
  if (view === "crear" && (route === "escritura" || state.currentRouteScrollToEditor)) {
    return currentWritingMode === "collaborative" ? "colaborativo" : "escritura";
  }
  if (view === "guardados" || route === "cuentos" || route === "revision") return "biblioteca";
  if (view === "miscuentos") return "misCuentos";
  if (view === "tienda") return "tienda";
  if (view === "juegos") return "juegos";
  if (view === "mi-nivel") return "miNivel";
  if (view === "docente") return "docente";
  return "inicio";
}

function getMascotSpeechContextLabel() {
  const mode = WRITING_MODES[currentWritingMode] || WRITING_MODES.free;
  return {
    modeLabel: cleanDisplayText(mode.label || "Escritura libre")
  };
}

function buildMascotPhrases(mascot, contextKey = getMascotSpeechContextKey()) {
  const slug = String(mascot?.id || "").replace(/^mascota_/, "");
  const style = PET_SPEECH_STYLES[slug] || PET_SPEECH_STYLES.cat;
  const builders = MASCOT_CONTEXT_PHRASE_BUILDERS[contextKey] || MASCOT_CONTEXT_PHRASE_BUILDERS.inicio;
  const context = getMascotSpeechContextLabel();
  return builders.map(build => build(style, context));
}

var mascotMoveTimer = null;
var mascotSpeechTimer = null;
var mascotPhraseTimer = null;
var mascotPhraseQueue = [];
var mascotPhraseOwner = "";
var mascotLastPhrase = "";
var mascotActionQueue = [];
var mascotDragState = null;
var mascotWasDragged = false;
var mascotStateTimer = null;
var mascotWritingTimer = null;
var mascotWritingPauseTimer = null;
var mascotCurrentState = "idle";
var mascotLastParagraphCount = 0;

function resetMascotPhraseQueue() {
  mascotPhraseQueue = [];
  mascotPhraseOwner = "";
}

const MASCOT_ANIMATION_BY_STATE = Object.freeze({
  idle: "idle",
  walking: "walk",
  running: "run",
  eating: "eat",
  dancing: "dance",
  positive: "gesture-positive",
  negative: "gesture-negative",
  reading: "idle",
  writing: "gesture-positive",
  thinking: "idle",
  celebrate: "dance"
});

const MASCOT_AMBIENT_ACTIONS = Object.freeze(["eating", "dancing", "positive", "negative"]);

function getEquippedMascot(stats = state.studentStats || getEmptyStudentStats()) {
  return CLUB_STORE_REWARDS.find(reward => reward.category === "mascot" && reward.id === stats.equippedMascot) || null;
}

function normalizeMascotCustomName(value = "") {
  return cleanDisplayText(value).replace(/\s+/g, " ").trim().slice(0, 24);
}

function getMascotDisplayName(mascot, stats = state.studentStats || getEmptyStudentStats()) {
  if (!mascot) return "Mascota";
  return normalizeMascotCustomName(stats?.mascotNames?.[mascot.id]) || cleanDisplayText(mascot.name) || "Mascota";
}

function requestMascotName(mascot, currentName = "") {
  if (!mascot || !els.mascotNameDialog || !els.mascotNameForm || !els.mascotNameInput) {
    return Promise.resolve(normalizeMascotCustomName(currentName) || null);
  }
  const previousName = normalizeMascotCustomName(currentName);
  els.mascotNameTitle.textContent = `Ponle un nombre a tu ${cleanDisplayText(mascot.name).toLowerCase()}`;
  els.mascotNameHelp.textContent = "Este será su nombre en el Club y aparecerá cuando pases el cursor sobre ella.";
  els.mascotNameInput.value = previousName;
  els.mascotNameInput.setCustomValidity("");

  return new Promise(resolve => {
    let settled = false;
    const finish = value => {
      if (settled) return;
      settled = true;
      els.mascotNameForm.onsubmit = null;
      els.cancelMascotNameBtn.onclick = null;
      els.mascotNameDialog.oncancel = null;
      if (els.mascotNameDialog.open) els.mascotNameDialog.close();
      resolve(value);
    };
    els.mascotNameForm.onsubmit = event => {
      event.preventDefault();
      const chosenName = normalizeMascotCustomName(els.mascotNameInput.value);
      if (!chosenName) {
        els.mascotNameInput.setCustomValidity("Escribe un nombre para tu mascota.");
        els.mascotNameInput.reportValidity();
        return;
      }
      finish(chosenName);
    };
    els.mascotNameInput.oninput = () => els.mascotNameInput.setCustomValidity("");
    els.cancelMascotNameBtn.onclick = () => finish(null);
    els.mascotNameDialog.oncancel = event => {
      event.preventDefault();
      finish(null);
    };
    els.mascotNameDialog.showModal();
    requestAnimationFrame(() => {
      els.mascotNameInput.focus();
      els.mascotNameInput.select();
    });
  });
}

function setMascotState(stateName, { duration = 0, resumeMovement = true } = {}) {
  if (!els.storyMascot || els.storyMascot.hidden) return;
  const nextState = MASCOT_ANIMATION_BY_STATE[stateName] ? stateName : "idle";
  mascotCurrentState = nextState;
  els.storyMascot.dataset.state = nextState;
  els.mascotImage.animationName = MASCOT_ANIMATION_BY_STATE[nextState];
  els.mascotImage.play?.();
  window.clearTimeout(mascotStateTimer);
  if (duration > 0) {
    mascotStateTimer = window.setTimeout(() => {
      setMascotState("idle");
      if (resumeMovement) scheduleMascotMovement(2200);
    }, duration);
  }
}

function showMascotSpeech(message, duration = 2800) {
  if (!els.mascotSpeech || !message) return;
  els.mascotSpeech.textContent = message;
  els.mascotSpeech.hidden = false;
  window.clearTimeout(mascotSpeechTimer);
  mascotSpeechTimer = window.setTimeout(() => {
    els.mascotSpeech.hidden = true;
  }, duration);
}

function getNextMascotPhrase(mascot = getEquippedMascot()) {
  if (!mascot) return "";
  const contextKey = getMascotSpeechContextKey();
  const phraseOwner = `${mascot.id}:${contextKey}:${currentWritingMode}`;
  if (mascotPhraseOwner !== phraseOwner || mascotPhraseQueue.length === 0) {
    mascotPhraseOwner = phraseOwner;
    mascotPhraseQueue = [...buildMascotPhrases(mascot, contextKey)];
    for (let index = mascotPhraseQueue.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [mascotPhraseQueue[index], mascotPhraseQueue[randomIndex]] = [mascotPhraseQueue[randomIndex], mascotPhraseQueue[index]];
    }
    if (mascotPhraseQueue.length > 1 && mascotPhraseQueue.at(-1) === mascotLastPhrase) {
      [mascotPhraseQueue[0], mascotPhraseQueue[mascotPhraseQueue.length - 1]] = [mascotPhraseQueue.at(-1), mascotPhraseQueue[0]];
    }
  }
  mascotLastPhrase = mascotPhraseQueue.pop() || "";
  return mascotLastPhrase;
}

function announceMascotContextPhrase(duration = 5600) {
  if (!els.storyMascot || els.storyMascot.hidden || els.storyMascot.classList.contains("is-resting")) return;
  const mascot = getEquippedMascot();
  if (!mascot) return;
  window.clearTimeout(mascotSpeechTimer);
  showMascotSpeech(getNextMascotPhrase(mascot), duration);
}

function getNextMascotAction() {
  if (mascotActionQueue.length === 0) {
    mascotActionQueue = [...MASCOT_AMBIENT_ACTIONS];
    for (let index = mascotActionQueue.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [mascotActionQueue[index], mascotActionQueue[randomIndex]] = [mascotActionQueue[randomIndex], mascotActionQueue[index]];
    }
  }
  return mascotActionQueue.pop() || "positive";
}

function performRandomMascotAction(duration = 5600) {
  if (mascotCurrentState !== "idle") return;
  setMascotState(getNextMascotAction(), { duration, resumeMovement: false });
}

function stopMascotPhrases() {
  window.clearTimeout(mascotPhraseTimer);
  mascotPhraseTimer = null;
}

function scheduleMascotPhrase(delay = 60000) {
  stopMascotPhrases();
  if (!els.storyMascot || els.storyMascot.hidden || els.storyMascot.classList.contains("is-resting")) return;
  mascotPhraseTimer = window.setTimeout(() => {
    const mascot = getEquippedMascot();
    if (!document.hidden && mascot && !els.storyMascot.hidden && !els.storyMascot.classList.contains("is-resting")) {
      showMascotSpeech(getNextMascotPhrase(mascot), 7200);
      performRandomMascotAction();
    }
    scheduleMascotPhrase(60000);
  }, Math.max(60000, Number(delay) || 60000));
}

function celebrateMascot(message = "¡Lo lograste!", duration = 2800) {
  if (!els.storyMascot || els.storyMascot.hidden) return;
  stopMascotMovement();
  showMascotSpeech(message, duration);
  setMascotState("celebrate", { duration });
}

function stopMascotMovement() {
  window.clearTimeout(mascotMoveTimer);
  mascotMoveTimer = null;
}

function getMascotMovementBounds() {
  const headerBottom = document.querySelector(".site-nav")?.getBoundingClientRect().bottom || 0;
  const mascotRect = els.storyMascot?.getBoundingClientRect() || { width: 112, height: 140 };
  const mobileDock = document.querySelector(".mobile-tool-dock");
  const dockHeight = mobileDock && getComputedStyle(mobileDock).display !== "none" ? mobileDock.getBoundingClientRect().height + 12 : 12;
  return {
    minX: 8,
    maxX: Math.max(8, window.innerWidth - mascotRect.width - 12),
    minY: Math.max(8, headerBottom + 8),
    maxY: Math.max(headerBottom + 8, window.innerHeight - mascotRect.height - dockHeight)
  };
}

function getMascotContentRect() {
  const activeView = [...document.querySelectorAll(".view")].find(view => !view.hidden);
  if (!activeView) return null;
  const content = activeView.querySelector([
    ".club-store-shell",
    ".app-shell",
    ".platform-games-shell",
    ".student-profile-shell",
    ".teacher-dashboard-shell",
    ".stories-shell"
  ].join(", ")) || activeView.firstElementChild;
  if (!content) return null;
  const rect = content.getBoundingClientRect();
  if (!Number.isFinite(rect.left) || rect.width < 120) return null;
  return rect;
}

function getMascotSafeLanes() {
  const bounds = getMascotMovementBounds();
  const mascotWidth = els.storyMascot?.getBoundingClientRect().width || 126;
  const contentRect = getMascotContentRect();
  const gap = 14;
  if (!contentRect) {
    return {
      bounds,
      left: { min: bounds.minX, max: bounds.minX },
      right: { min: bounds.maxX, max: bounds.maxX }
    };
  }
  const leftMax = Math.min(bounds.maxX, contentRect.left - mascotWidth - gap);
  const rightMin = Math.max(bounds.minX, contentRect.right + gap);
  return {
    bounds,
    left: leftMax >= bounds.minX ? { min: bounds.minX, max: leftMax } : null,
    right: rightMin <= bounds.maxX ? { min: rightMin, max: bounds.maxX } : null
  };
}

function chooseMascotSafeSide(preferredSide = "") {
  const lanes = getMascotSafeLanes();
  if (preferredSide && lanes[preferredSide]) return preferredSide;
  if (lanes.left && lanes.right) return Math.random() < .5 ? "left" : "right";
  if (lanes.left) return "left";
  if (lanes.right) return "right";
  return preferredSide || (els.storyMascot?.getBoundingClientRect().left < window.innerWidth / 2 ? "left" : "right");
}

function positionMascotAtSafeSide(side, { y, animate = true } = {}) {
  const lanes = getMascotSafeLanes();
  const safeSide = chooseMascotSafeSide(side);
  const lane = lanes[safeSide];
  const fallbackX = safeSide === "left" ? lanes.bounds.minX : lanes.bounds.maxX;
  const x = lane ? lane.min + Math.random() * Math.max(0, lane.max - lane.min) : fallbackX;
  const nextY = Number.isFinite(y)
    ? y
    : lanes.bounds.minY + Math.random() * Math.max(0, lanes.bounds.maxY - lanes.bounds.minY);
  positionMascot(x, nextY, { animate });
  els.storyMascot.dataset.side = safeSide;
  els.storyMascot.classList.toggle("is-facing-left", safeSide === "left");
  return safeSide;
}

function snapMascotToSafeSide({ animate = true, y } = {}) {
  if (!els.storyMascot) return;
  const rect = els.storyMascot.getBoundingClientRect();
  const lanes = getMascotSafeLanes();
  const distances = [
    lanes.left ? ["left", Math.abs(rect.left - lanes.left.max)] : null,
    lanes.right ? ["right", Math.abs(rect.left - lanes.right.min)] : null
  ].filter(Boolean).sort((a, b) => a[1] - b[1]);
  const side = distances[0]?.[0] || chooseMascotSafeSide(rect.left < window.innerWidth / 2 ? "left" : "right");
  positionMascotAtSafeSide(side, { y: Number.isFinite(y) ? y : rect.top, animate });
}

function positionMascot(x, y, { animate = true } = {}) {
  if (!els.storyMascot) return;
  const bounds = getMascotMovementBounds();
  const nextX = Math.min(bounds.maxX, Math.max(bounds.minX, Number(x) || bounds.minX));
  const nextY = Math.min(bounds.maxY, Math.max(bounds.minY, Number(y) || bounds.minY));
  els.storyMascot.classList.toggle("is-dragging", !animate);
  els.storyMascot.style.setProperty("--mascot-x", `${Math.round(nextX)}px`);
  els.storyMascot.style.setProperty("--mascot-y", `${Math.round(nextY)}px`);
  els.storyMascot.dataset.positioned = "true";
}

function scheduleMascotMovement(delay = 120000) {
  stopMascotMovement();
  if (!els.storyMascot || els.storyMascot.hidden || els.storyMascot.classList.contains("is-resting")) return;
  if (["reading", "writing", "thinking", "celebrate"].includes(mascotCurrentState)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  mascotMoveTimer = window.setTimeout(() => {
    const lanes = getMascotSafeLanes();
    const currentSide = chooseMascotSafeSide(els.storyMascot.dataset.side);
    const oppositeSide = currentSide === "left" ? "right" : "left";
    const nextSide = lanes[oppositeSide] && Math.random() < .72 ? oppositeSide : currentSide;
    const crossing = nextSide !== currentSide;
    const travelState = Math.random() < .38 ? "running" : "walking";
    setMascotState(travelState);
    els.storyMascot.classList.toggle("is-crossing", crossing);
    positionMascotAtSafeSide(nextSide);
    window.setTimeout(() => {
      els.storyMascot?.classList.remove("is-crossing");
      if (mascotCurrentState === travelState) setMascotState("idle");
    }, 2450);
    scheduleMascotMovement(120000 + Math.random() * 30000);
  }, Math.max(120000, Number(delay) || 120000));
}

function reactMascot() {
  if (!els.storyMascot || !els.mascotSpeech) return;
  const message = getNextMascotPhrase();
  showMascotSpeech(message, 5200);
  if (mascotCurrentState === "idle") setMascotState(getNextMascotAction(), { duration: 4400, resumeMovement: false });
}

function renderInteractiveMascot() {
  if (!els.storyMascot) return;
  const mascot = state.name ? getEquippedMascot(getStoreStatsForCurrentUser()) : null;
  if (!mascot) {
    els.storyMascot.hidden = true;
    stopMascotMovement();
    stopMascotPhrases();
    return;
  }
  els.storyMascot.hidden = false;
  const displayName = getMascotDisplayName(mascot);
  els.storyMascot.dataset.mascotId = mascot.id;
  els.storyMascot.dataset.state = mascotCurrentState;
  els.storyMascot.setAttribute("aria-label", `${displayName}, mascota interactiva`);
  els.mascotCharacter.setAttribute("aria-label", `Jugar con ${displayName}`);
  if (els.mascotImage.getAttribute("src") !== mascot.modelAsset) els.mascotImage.setAttribute("src", mascot.modelAsset);
  els.mascotImage.setAttribute("poster", mascot.asset);
  els.mascotImage.setAttribute("alt", `${displayName}, ${mascot.name.toLowerCase()} 3D del Club`);
  els.mascotImage.animationName = MASCOT_ANIMATION_BY_STATE[mascotCurrentState] || "idle";
  els.mascotImage.play?.();
  els.mascotName.textContent = displayName;
  els.mascotName.title = displayName;
  const resting = sessionStorage.getItem("story-mascot-resting") === "1";
  els.storyMascot.classList.toggle("is-resting", resting);
  els.mascotCharacter.hidden = resting;
  els.mascotRestBtn.hidden = resting;
  els.mascotWakeBtn.hidden = !resting;
  requestAnimationFrame(() => {
    if (!els.storyMascot.dataset.positioned) {
      const bounds = getMascotMovementBounds();
      positionMascotAtSafeSide("right", { y: bounds.maxY - 12 });
    } else {
      const y = parseFloat(els.storyMascot.style.getPropertyValue("--mascot-y"));
      snapMascotToSafeSide({ y });
    }
    scheduleMascotMovement();
    scheduleMascotPhrase();
  });
}

function moveMascotNearWritingDesk() {
  if (!els.storyMascot || !els.writingEditor) return;
  const editorRect = els.writingEditor.getBoundingClientRect();
  if (editorRect.bottom < 0 || editorRect.top > window.innerHeight) return;
  const mascotRect = els.storyMascot.getBoundingClientRect();
  const y = Math.min(window.innerHeight - mascotRect.height - 18, Math.max(editorRect.top + 18, editorRect.bottom - mascotRect.height - 18));
  const leftSpace = Math.max(0, editorRect.left);
  const rightSpace = Math.max(0, window.innerWidth - editorRect.right);
  positionMascotAtSafeSide(leftSpace >= rightSpace ? "left" : "right", { y });
}

function startMascotWritingSequence() {
  if (!els.storyMascot || els.storyMascot.hidden || els.storyMascot.classList.contains("is-resting")) return;
  stopMascotMovement();
  window.clearTimeout(mascotWritingTimer);
  window.clearTimeout(mascotWritingPauseTimer);
  moveMascotNearWritingDesk();
  setMascotState("reading");
  showMascotSpeech("Leeré mientras preparas tu historia.", 2300);
  mascotWritingTimer = window.setTimeout(() => {
    setMascotState("writing");
    showMascotSpeech("¡También anotaré algunas ideas!", 2200);
  }, 3600);
}

function getMascotParagraphCount() {
  const body = String(els.storyBody?.value || "").trim();
  if (!body) return 0;
  return body.split(/\n\s*\n|(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ])/).filter(part => part.trim().length >= 35).length;
}

function handleMascotWritingInput() {
  if (!els.storyMascot || els.storyMascot.hidden || els.storyMascot.classList.contains("is-resting")) return;
  stopMascotMovement();
  window.clearTimeout(mascotWritingPauseTimer);
  if (!["reading", "writing"].includes(mascotCurrentState)) startMascotWritingSequence();
  const paragraphCount = getMascotParagraphCount();
  if (paragraphCount > mascotLastParagraphCount && paragraphCount > 0) {
    mascotLastParagraphCount = paragraphCount;
    celebrateMascot("¡Nuevo párrafo! Tu historia está creciendo.", 2300);
    mascotWritingTimer = window.setTimeout(() => setMascotState("writing"), 2450);
  }
  mascotWritingPauseTimer = window.setTimeout(() => {
    setMascotState("thinking");
    showMascotSpeech("Estoy pensando en lo que ocurrirá después…", 2600);
    mascotWritingTimer = window.setTimeout(() => setMascotState("reading"), 2900);
  }, 5200);
}

function scheduleMascotWritingPause() {
  window.clearTimeout(mascotWritingPauseTimer);
  mascotWritingPauseTimer = window.setTimeout(() => {
    if (document.activeElement === els.storyBody || document.activeElement === els.storyTitle) return;
    setMascotState("idle");
    scheduleMascotMovement(3200);
  }, 1800);
}

function bindMascotEvents() {
  if (!els.storyMascot || els.storyMascot.dataset.bound === "true") return;
  els.storyMascot.dataset.bound = "true";
  els.mascotCharacter?.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" || event.pointerType === "pen") {
      els.storyMascot.classList.add("is-controls-open");
    }
  });
  els.storyMascot.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse" || event.pointerType === "pen") {
      els.storyMascot.classList.remove("is-controls-open");
    }
  });
  els.mascotCharacter?.addEventListener("click", () => {
    if (mascotWasDragged) {
      mascotWasDragged = false;
      return;
    }
    reactMascot();
  });
  els.mascotCharacter?.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    const rect = els.storyMascot.getBoundingClientRect();
    mascotDragState = { offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    mascotWasDragged = false;
    stopMascotMovement();
    els.mascotCharacter.setPointerCapture?.(event.pointerId);
  });
  window.addEventListener("pointermove", event => {
    if (!mascotDragState) return;
    mascotWasDragged = true;
    positionMascot(event.clientX - mascotDragState.offsetX, event.clientY - mascotDragState.offsetY, { animate: false });
  });
  window.addEventListener("pointerup", () => {
    if (!mascotDragState) return;
    mascotDragState = null;
    els.storyMascot.classList.remove("is-dragging");
    snapMascotToSafeSide();
    scheduleMascotMovement(7000);
  });
  els.mascotRestBtn?.addEventListener("click", event => {
    event.stopPropagation();
    els.storyMascot.classList.remove("is-controls-open");
    sessionStorage.setItem("story-mascot-resting", "1");
    els.storyMascot.classList.add("is-resting");
    els.mascotCharacter.hidden = true;
    els.mascotRestBtn.hidden = true;
    els.mascotWakeBtn.hidden = false;
    stopMascotMovement();
    stopMascotPhrases();
  });
  els.mascotWakeBtn?.addEventListener("click", () => {
    sessionStorage.removeItem("story-mascot-resting");
    els.storyMascot.classList.remove("is-resting");
    els.mascotCharacter.hidden = false;
    els.mascotRestBtn.hidden = false;
    els.mascotWakeBtn.hidden = true;
    reactMascot();
    scheduleMascotPhrase();
  });
  window.addEventListener("resize", () => {
    if (els.storyMascot.hidden) return;
    const y = parseFloat(els.storyMascot.style.getPropertyValue("--mascot-y"));
    snapMascotToSafeSide({ animate: false, y });
    els.storyMascot.classList.remove("is-dragging");
  });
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
  if (!hasRequiredStoreReward(reward, stats)) {
    const prerequisite = CLUB_STORE_REWARDS.find(item => item.id === reward.requiredReward);
    return alert(`Primero debes adquirir ${prerequisite?.name || "la evolución anterior"}.`);
  }
  if (stats.pergaminsAvailable < reward.cost) {
    return alert("No tienes suficientes 📜 Pergaminos para desbloquear esta recompensa. Sigue escribiendo, leyendo y participando en el Club.");
  }
  if (state.firebase
    && modularResources.rewardsService?.purchaseReward) {
    try {
      await modularResources.rewardsService.purchaseReward(state.firebase, reward.id);
      await loadStudentStats();
      renderClubStore();
      renderInteractiveMascot();
      showPergaminToast(`Has adquirido ${reward.name}.`, {
        type: "spend",
        title: "Recompensa desbloqueada",
        icon: reward.emoji || "&#127873;",
        actionLabel: "Equipar ahora",
        onAction: () => equipStoreReward(reward.id)
      });
      return;
    } catch (error) {
      console.info("Compra segura no disponible.", error);
      if (!isClientEconomyFallbackAllowed()) return;
    }
  }
  if (state.firebase && !isClientEconomyFallbackAllowed()) return;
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
  if (reward.category === "mascot") {
    const chosenName = await requestMascotName(reward, state.studentStats.mascotNames?.[reward.id] || "");
    if (chosenName) {
      state.studentStats.mascotNames = { ...(state.studentStats.mascotNames || {}), [reward.id]: chosenName };
      state.studentStats.equippedMascot = reward.id;
    }
  }
  await persistStudentStats(state.studentStats);
  renderClubStore();
  renderInteractiveMascot();
  if (reward.category === "mascot") {
    const wasEquipped = state.studentStats.equippedMascot === reward.id;
    const displayName = getMascotDisplayName(reward, state.studentStats);
    showPergaminToast(wasEquipped
      ? `¡${displayName} ahora te acompaña por el Club!`
      : `Has adoptado a ${reward.name}. Puedes ponerle nombre cuando quieras equiparlo.`, {
      type: wasEquipped ? "equip" : "spend",
      title: wasEquipped ? "¡Mascota adoptada y equipada!" : "Mascota adoptada",
      icon: reward.emoji || "🐾"
    });
    return;
  }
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
  if (reward.category === "magic_book") stats.equippedMagicBook = reward.id;
  if (reward.category === "mascot") {
    const currentName = stats.mascotNames?.[reward.id] || "";
    const chosenName = await requestMascotName(reward, currentName);
    if (!chosenName) return;
    stats.mascotNames = { ...(stats.mascotNames || {}), [reward.id]: chosenName };
    stats.equippedMascot = reward.id;
  }
  if (!teacherPreview) {
    if (state.firebase && modularResources.rewardsService?.equipReward) {
      try {
        await modularResources.rewardsService.equipReward(state.firebase, reward.id, {
          mascotName: reward.category === "mascot" ? stats.mascotNames?.[reward.id] || "" : ""
        });
        await loadStudentStats();
        const freshStats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
        if (reward.category === "frame") await updateCurrentUserStoryRewardDecorations(freshStats, { includeAuthorDecoration: false });
        renderStudentAchievementProfile();
        applyWritingDeskTheme(freshStats);
        renderStories();
        renderMyCuentos();
        renderClubStore();
        renderInteractiveMascot();
        const equippedLabel = reward.category === "mascot" ? getMascotDisplayName(reward, freshStats) : reward.name;
        showPergaminToast(`Has equipado ${equippedLabel} en tu perfil.`, {
          type: "equip",
          title: "Personalizaci\u00F3n equipada",
          icon: reward.emoji || "&#10024;"
        });
        return;
      } catch (error) {
        console.info("Equipamiento seguro no disponible.", error);
        if (!isClientEconomyFallbackAllowed()) return;
      }
    }
    if (state.firebase && !isClientEconomyFallbackAllowed()) return;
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
      reason: `Docente administrador equipó ${reward.name} en modo vista previa.`,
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
  renderInteractiveMascot();
  const equippedLabel = reward.category === "mascot" ? getMascotDisplayName(reward, stats) : reward.name;
  showPergaminToast(teacherPreview
    ? `Docente administrador equipó ${reward.name} en modo vista previa.`
    : `Has equipado ${equippedLabel} en tu perfil.`, {
      type: "equip",
      title: "Personalizaci\u00F3n equipada",
      icon: reward.emoji || "&#10024;"
    });
}

async function updateCurrentUserStoryRewardDecorations(stats = state.studentStats || getEmptyStudentStats(), options = {}) {
  if (!isStudentRole()) return;
  const { includeAuthorDecoration = true } = options;
  const authorEquippedFrame = stats.equippedFrame || "";
  const authorEquippedTitleEffect = stats.equippedTitleEffect || "";
  const authorDecoration = buildAuthorDecorationSnapshot(stats);
  const userKeys = [state.email, state.rut, state.name].filter(Boolean).map(value => String(value).toLowerCase());
  state.stories = (state.stories || []).map(story => {
    const storyKeys = [story.authorId, story.authorEmail, story.ownerEmail, story.createdBy, story.email, story.author]
      .filter(Boolean)
      .map(value => String(value).toLowerCase());
    return storyKeys.some(key => userKeys.includes(key))
      ? {
          ...story,
          authorEquippedFrame,
          authorEquippedTitleEffect,
          ...(includeAuthorDecoration ? { authorDecoration } : {})
        }
      : story;
  });
  state.drafts = (state.drafts || []).map(draft => ({
    ...draft,
    authorEquippedFrame,
    authorEquippedTitleEffect,
    ...(includeAuthorDecoration ? { authorDecoration } : {})
  }));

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
        authorEquippedTitleEffect,
        ...(includeAuthorDecoration ? { authorDecoration } : {})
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
        authorEquippedTitleEffect,
        ...(includeAuthorDecoration ? { authorDecoration } : {})
      })));
    }
  } catch (error) {
    console.info("No se pudieron actualizar los estilos de cuentos del estudiante.", error);
  }
}

function getWriterProfileSummary(stats = state.studentStats || getEmptyStudentStats()) {
  const ownedStories = (state.stories || []).filter(story =>
    isStoryOwnedByCurrentUser(story) &&
    !story.deleted &&
    (story.status || "published") !== "draft"
  );
  const combinedText = ownedStories.map(story => `${story.title || ""} ${story.body || ""}`).join(" ");
  const normalizedText = normalizeTextForChallenge(combinedText);
  const connectorPattern = /\b(ademas|aunque|porque|entonces|despues|mientras|cuando|pero|tambien|finalmente|primero|luego|por eso|sin embargo|de pronto|al final)\b/g;
  const connectorsUsed = (normalizedText.match(connectorPattern) || []).length;
  const wordsWritten = ownedStories.reduce((total, story) => total + countStoryWords(story.body || ""), 0);
  const specialties = [
    { name: "Cuentos de aventura", icon: "🧭", words: ["aventura", "viaje", "mision", "tesoro", "mapa", "bosque", "montaña", "camino", "explorar", "heroe"] },
    { name: "Cuentos de fantasía", icon: "✨", words: ["magia", "magico", "bruja", "hechizo", "dragon", "hada", "castillo", "reino", "encantado"] },
    { name: "Cuentos de misterio", icon: "🔍", words: ["misterio", "secreto", "pista", "sombra", "desaparecio", "noche", "fantasma", "enigma"] },
    { name: "Cuentos de amistad", icon: "🤝", words: ["amigo", "amiga", "amistad", "equipo", "juntos", "ayudar", "compañero", "familia"] },
    { name: "Cuentos de humor", icon: "🎭", words: ["risa", "rio", "rieron", "gracioso", "broma", "divertido", "carcajada"] }
  ];
  const specialty = specialties
    .map(item => ({
      ...item,
      score: item.words.reduce((score, word) => score + (normalizedText.match(new RegExp(`\\b${word}\\b`, "g")) || []).length, 0)
    }))
    .sort((a, b) => b.score - a.score)[0];
  const mascotReward = CLUB_STORE_REWARDS.find(reward => reward.category === "mascot" && reward.id === stats.equippedMascot);
  const objectReward = CLUB_STORE_REWARDS.find(reward => reward.category === "title_effect" && reward.id === stats.equippedTitleEffect);
  return {
    ownedStories,
    wordsWritten,
    connectorsUsed,
    specialty: specialty?.score > 0 ? specialty : specialties[0],
    mascotName: mascotReward ? getMascotDisplayName(mascotReward, stats) : "Sin mascota equipada",
    mascotEmoji: mascotReward?.emoji || "🐾",
    objectName: objectReward?.name || "Sin objeto equipado",
    objectEmoji: objectReward?.emoji || "🎒"
  };
}

function renderWriterStickerAlbum(stats, profile) {
  const stickers = [
    { icon: "🪶", name: "Primera historia", description: "Publicaste tu primer cuento.", unlocked: profile.ownedStories.length >= 1 },
    { icon: "📚", name: "Autor en marcha", description: "Publicaste 2 cuentos.", unlocked: profile.ownedStories.length >= 2 },
    { icon: "✍️", name: "Mil palabras", description: "Escribiste al menos 1.000 palabras.", unlocked: profile.wordsWritten >= 1000 },
    { icon: "🔗", name: "Tejedor de ideas", description: "Usaste 10 conectores narrativos.", unlocked: profile.connectorsUsed >= 10 },
    { icon: "💬", name: "Voz que inspira", description: "Recibiste tu primer comentario.", unlocked: Number(stats.commentsReceivedCount || 0) >= 1 },
    { icon: "⭐", name: "Favorito del Club", description: "Recibiste al menos 5 votos.", unlocked: Number(stats.totalVotesReceived || 0) >= 5 },
    { icon: "🏆", name: "Desafío superado", description: "Completaste un desafío.", unlocked: Number(stats.completedChallengesCount || 0) >= 1 },
    { icon: "🧰", name: "Coleccionista", description: "Conseguiste 3 objetos de la tienda.", unlocked: (stats.ownedRewards || []).length >= 3 }
  ];
  const unlockedCount = stickers.filter(sticker => sticker.unlocked).length;
  return `
    <section class="writer-sticker-album" aria-labelledby="writerStickerAlbumTitle">
      <header>
        <div>
          <span class="writer-section-kicker">Colección personal</span>
          <h3 id="writerStickerAlbumTitle">Álbum de stickers y logros</h3>
        </div>
        <strong>${unlockedCount} / ${stickers.length} desbloqueados</strong>
      </header>
      <div class="writer-sticker-grid">
        ${stickers.map(sticker => `
          <article class="writer-sticker ${sticker.unlocked ? "is-unlocked" : "is-locked"}">
            <span class="writer-sticker-icon" aria-hidden="true">${sticker.unlocked ? sticker.icon : "🔒"}</span>
            <div>
              <strong>${escapeDisplayText(sticker.name)}</strong>
              <small>${escapeDisplayText(sticker.unlocked ? sticker.description : "Sigue escribiendo para descubrirlo.")}</small>
            </div>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function renderStudentAchievementProfile() {
  if (!els.studentAchievementProfile || !els.studentAchievementContent) return;
  const visible = isStudentRole() && Boolean(state.name);
  els.studentAchievementProfile.hidden = !visible;
  if (els.studentProfessionalCollection) els.studentProfessionalCollection.hidden = !visible;
  if (els.studentTitlesShowcase) els.studentTitlesShowcase.hidden = !visible;
  renderInteractiveMascot();
  if (!visible) return;

  state.studentStats = refreshStudentStatsFromStories(state.studentStats || getEmptyStudentStats());
  const stats = state.studentStats;
  const writerProfile = getWriterProfileSummary(stats);
  renderUserSummary();
  applyRewardPageBackground(stats);
  applyWritingDeskTheme(stats);
  applyStudentProfileRewardClasses(stats);
  const unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  const equippedTitleName = cleanDisplayText(stats.equippedTitle || stats.currentTitle || "");
  const currentTitle = cleanDisplayText(equippedTitleName || unlockedTitles[unlockedTitles.length - 1] || "");
  const completedCount = Number(stats.completedChallengesCount || stats.completedChallengeIds?.length || 0);
  const availableChallenges = getAvailableStudentChallenges();
  const titleRules = getStudentTitleCatalog();
  const unlockedSet = new Set(unlockedTitles.map(title => String(title).toLowerCase()));
  const isTitleUnlocked = rule => unlockedSet.has(String(rule.name).toLowerCase())
    || String(rule.name || "").toLowerCase() === String(equippedTitleName || "").toLowerCase();
  const earnedTitles = [
    ...titleRules.filter(isTitleUnlocked),
    ...unlockedTitles
      .filter(title => !titleRules.some(rule => String(rule.name).toLowerCase() === String(title).toLowerCase()))
      .map(title => ({ id: `earned-${title}`, name: title, requiredCompletedChallenges: 0, status: "active" }))
  ];
  const pendingTitles = titleRules.filter(rule => !isTitleUnlocked(rule));
  const getTitleVisualSection = rule => {
    const linkedChallenge = rule.challengeId ? availableChallenges.find(challenge => challenge.id === rule.challengeId) : null;
    return linkedChallenge ? getChallengeSectionId(linkedChallenge) : "creative";
  };
  const titlePreviewLimit = 10;
  const showAllEarnedTitles = Boolean(state.showAllEarnedTitles);
  const showAllPendingTitles = Boolean(state.showAllPendingTitles);
  const visibleEarnedTitles = showAllEarnedTitles ? earnedTitles : earnedTitles.slice(0, titlePreviewLimit);
  const visiblePendingTitles = showAllPendingTitles ? pendingTitles : pendingTitles.slice(0, titlePreviewLimit);
  const getTitleListHint = (items, visibleItems, expanded) => items.length > titlePreviewLimit
    ? `<p class="achievement-list-hint">Mostrando ${visibleItems.length} de ${items.length} t\u00edtulos.</p>`
    : "";
  const getTitleListToggle = (listName, items, visibleItems, expanded) => items.length > titlePreviewLimit
    ? `<button class="secondary-button compact-button achievement-show-more-btn" type="button" data-toggle-title-list="${listName}">${expanded ? "Ver menos" : `Ver m\u00e1s (${items.length - visibleItems.length})`}</button>`
    : "";
  const earnedList = earnedTitles.length
    ? visibleEarnedTitles.map(rule => {
        const isEquipped = currentTitle === rule.name;
        const required = Number(rule.requiredCompletedChallenges || 0);
        const linkedChallenge = rule.challengeId ? availableChallenges.find(challenge => challenge.id === rule.challengeId) : null;
        const progressText = linkedChallenge
          ? "Desbloqueado"
          : required > 0
            ? `Desbloqueado: ${required} desaf\u00edo${required === 1 ? "" : "s"} requerido${required === 1 ? "" : "s"}`
            : "Desbloqueado";
        const visualSection = getTitleVisualSection(rule);
        return `<article class="achievement-title-card is-earned title-style-${visualSection}" data-title-section="${visualSection}">
          <div>
            <strong class="title-gradient">${escapeDisplayText(rule.name)}</strong>
            <span>${escapeDisplayText(progressText)}</span>
          </div>
          <button class="secondary-button compact-button" type="button" data-equip-title="${escapeDisplayText(rule.name)}" ${isEquipped ? "disabled" : ""}>${isEquipped ? "Equipado" : "Equipar t\u00edtulo"}</button>
        </article>`;
      }).join("")
    : `<p class="muted-small">A\u00fan no tienes t\u00edtulos desbloqueados. Completa desaf\u00edos publicados por tu docente para conseguirlos.</p>`;
  const pendingList = pendingTitles.length
    ? visiblePendingTitles.map(rule => {
        const linkedChallenge = rule.challengeId ? availableChallenges.find(challenge => challenge.id === rule.challengeId) : null;
        const required = Number(rule.requiredCompletedChallenges || 0);
        const remaining = Math.max(required - completedCount, 0);
        const linkedProgress = linkedChallenge ? getChallengeProgress(linkedChallenge, stats) : null;
        const progressCurrent = linkedProgress ? linkedProgress.current : Math.min(completedCount, required);
        const progressTarget = linkedProgress ? linkedProgress.target : Math.max(required, 1);
        const progressPercent = linkedProgress ? linkedProgress.percent : Math.min(100, Math.round((progressCurrent / progressTarget) * 100));
        const keywordHint = getKeywordRequirementLabel(rule);
        const hasRuleKeywords = getKeywordValues(rule).length > 0;
        const progressText = linkedChallenge
          ? getChallengeProgressLabel(linkedChallenge, linkedProgress)
          : hasRuleKeywords
            ? keywordHint
            : `Faltan ${remaining} desaf\u00edo${remaining === 1 ? "" : "s"} para conseguirlo`;
        const visualSection = getTitleVisualSection(rule);
        return `<article class="achievement-title-card is-locked title-style-${visualSection}" data-title-section="${visualSection}">
          <div>
            <strong>${escapeDisplayText(rule.name)}</strong>
            <span>${escapeDisplayText(progressText)}</span>
            <div class="title-unlock-progress" aria-label="Progreso ${progressCurrent} de ${progressTarget}">
              <div class="title-unlock-progress-meta">
                <b>${progressCurrent} / ${progressTarget}</b>
                <b>${progressPercent}%</b>
              </div>
              <div class="title-unlock-progress-bar"><span style="width:${progressPercent}%"></span></div>
            </div>
          </div>
          <span class="achievement-lock-label">No conseguido</span>
        </article>`;
      }).join("")
    : `<p class="muted-small">No hay t\u00edtulos pendientes en este momento.</p>`;
  const earnedHint = getTitleListHint(earnedTitles, visibleEarnedTitles, showAllEarnedTitles);
  const pendingHint = getTitleListHint(pendingTitles, visiblePendingTitles, showAllPendingTitles);
  const earnedToggle = getTitleListToggle("earned", earnedTitles, visibleEarnedTitles, showAllEarnedTitles);
  const pendingToggle = getTitleListToggle("pending", pendingTitles, visiblePendingTitles, showAllPendingTitles);
  const renderChallengeCard = challenge => {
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
        <strong>${escapeDisplayText(challenge.title || "Desaf\u00edo sin t\u00edtulo")}</strong>
        <p>${escapeDisplayText(challenge.description || "Escribe un cuento que cumpla este desaf\u00edo.")}</p>
        ${requiredParts.length ? `<span>${escapeDisplayText(requiredParts.join(" · "))}</span>` : ""}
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
  };
  const challengeList = availableChallenges.length
    ? CHALLENGE_SECTIONS.map(section => {
        const sectionChallenges = availableChallenges.filter(challenge => getChallengeSectionId(challenge) === section.id);
        if (!sectionChallenges.length) return "";
        return `<section class="achievement-challenge-group challenge-group-${section.id}" aria-labelledby="challenge-group-${section.id}">
          <header>
            <h4 id="challenge-group-${section.id}">${escapeDisplayText(section.title)}</h4>
            <p>${escapeDisplayText(section.description)}</p>
          </header>
          <div class="achievement-challenge-grid">${sectionChallenges.map(renderChallengeCard).join("")}</div>
        </section>`;
      }).join("")
    : `<p class="muted-small">No hay desaf\u00edos activos para tu curso en este momento.</p>`;
  const equippedRewards = [
    stats.equippedFrame && CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedFrame),
    stats.equippedBackground && CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedBackground),
    stats.equippedWritingDesk && CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedWritingDesk),
    stats.equippedTitleEffect && CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedTitleEffect),
    stats.equippedMascot && CLUB_STORE_REWARDS.find(reward => reward.id === stats.equippedMascot)
  ].filter(Boolean);
  const customizationList = equippedRewards.length
    ? equippedRewards.map(reward => {
        const rewardName = reward.category === "mascot" ? getMascotDisplayName(reward, stats) : reward.name;
        return `<span class="profile-reward-chip">${escapeDisplayText(reward.emoji)} ${escapeDisplayText(rewardName)}</span>`;
      }).join("")
    : `<span class="muted-small">Aún no has equipado recompensas visuales.</span>`;

  const writerRank = currentTitle || "Aprendiz de las Historias";
  const writerInitial = cleanDisplayText(state.name || "?").charAt(0).toUpperCase() || "?";
  const writerCardNumber = String(
    Math.abs([...String(state.name || "club")].reduce((sum, character) => sum + character.charCodeAt(0), 0))
  ).padStart(4, "0");

  els.studentAchievementContent.innerHTML = `
    <section class="writer-club-card" aria-labelledby="writerClubCardName">
      <div class="writer-card-ribbon">Carnet oficial</div>
      <header class="writer-card-header">
        <div class="writer-card-seal" aria-hidden="true">${escapeDisplayText(writerInitial)}</div>
        <div class="writer-card-identity">
          <span>El Club de las Historias</span>
          <h3 id="writerClubCardName">${escapeDisplayText(state.name || "Escritor")}</h3>
          <div class="writer-card-rank">
            <small>Rango actual</small>
            <strong>${renderTitleAchievementBadge(writerRank, stats.equippedTitleEffect || "")}</strong>
          </div>
        </div>
        <div class="writer-card-emblem" aria-hidden="true">🪶</div>
      </header>
      <div class="writer-card-specialty">
        <span aria-hidden="true">${writerProfile.specialty.icon}</span>
        <div><small>Especialidad narrativa</small><strong>${escapeDisplayText(writerProfile.specialty.name)}</strong></div>
      </div>
      <div class="writer-card-stats">
        <article><span>📚</span><small>Cuentos publicados</small><strong>${Number(stats.publishedStoriesCount || 0).toLocaleString("es-CL")}</strong></article>
        <article><span>✍️</span><small>Palabras escritas</small><strong>${writerProfile.wordsWritten.toLocaleString("es-CL")}</strong></article>
        <article><span>🔗</span><small>Conectores usados</small><strong>${writerProfile.connectorsUsed.toLocaleString("es-CL")}</strong></article>
        <article><span>💬</span><small>Comentarios recibidos</small><strong>${Number(stats.commentsReceivedCount || 0).toLocaleString("es-CL")}</strong></article>
      </div>
      <footer class="writer-card-equipment">
        <div><span>${writerProfile.mascotEmoji}</span><small>Mascota equipada</small><strong>${escapeDisplayText(writerProfile.mascotName)}</strong></div>
        <div><span>${writerProfile.objectEmoji}</span><small>Objeto legendario</small><strong>${escapeDisplayText(writerProfile.objectName)}</strong></div>
      </footer>
      <span class="writer-card-number">CLUB · ${writerCardNumber}</span>
    </section>
  `;
  if (els.studentProfessionalCollectionContent) {
    els.studentProfessionalCollectionContent.innerHTML = renderWriterStickerAlbum(stats, writerProfile)
      .replace("Colección personal", "Colección profesional");
  }
  if (els.studentTitlesShowcaseContent) {
    els.studentTitlesShowcaseContent.innerHTML = `
      <div class="achievement-title-journey">
        <section class="achievement-title-panel earned-title-panel" aria-label="T\u00edtulos conseguidos">
          <h3>T\u00edtulos conseguidos <span>${earnedTitles.length}</span></h3>
          ${earnedHint}
          <div class="achievement-title-list">${earnedList}</div>
          ${earnedToggle}
        </section>
        <section class="achievement-title-panel pending-title-panel" aria-label="T\u00edtulos por conseguir">
          <div class="pending-title-heading">
            <div>
              <span class="writer-section-kicker">Próximos rangos</span>
              <h3>Títulos por conseguir <span>${pendingTitles.length}</span></h3>
            </div>
            <p>Completa desafíos para llenar las barras y desbloquear nuevos rangos.</p>
          </div>
          ${pendingHint}
          <div class="achievement-title-list">${pendingList}</div>
          ${pendingToggle}
        </section>
      </div>
    `;
  }
  repairDisplayTextInElement(els.studentAchievementContent);
  repairDisplayTextInElement(els.studentProfessionalCollectionContent);
  repairDisplayTextInElement(els.studentTitlesShowcaseContent);
  els.studentTitlesShowcaseContent?.querySelectorAll("[data-equip-title]").forEach(button => {
    button.addEventListener("click", () => equipStudentTitle(button.dataset.equipTitle));
  });
  els.studentTitlesShowcaseContent?.querySelectorAll("[data-toggle-title-list]").forEach(button => {
    button.addEventListener("click", () => {
      if (button.dataset.toggleTitleList === "earned") state.showAllEarnedTitles = !state.showAllEarnedTitles;
      if (button.dataset.toggleTitleList === "pending") state.showAllPendingTitles = !state.showAllPendingTitles;
      renderStudentAchievementProfile();
    });
  });
}

function applyStudentProfileRewardClasses(stats = state.studentStats || getEmptyStudentStats()) {
  const rewardClasses = getProfileRewardClassList(stats).split(/\s+/).filter(Boolean);
  const applyClasses = element => {
    if (!element) return;
    element.className = element.className
      .split(/\s+/)
      .filter(className => className && !/^(profile-frame-|profile-bg-|title-effect-)/.test(className))
      .join(" ");
    rewardClasses.forEach(className => element.classList.add(className));
  };
  applyClasses(els.studentAchievementProfile);
  applyClasses(document.querySelector("#miscuentos .stories-section"));
}

async function equipStudentTitle(titleName) {
  const title = String(titleName || "").trim();
  if (!title || !isStudentRole()) return;
  const statsKey = getCurrentStudentStatsKey();
  const stats = state.studentStats || getEmptyStudentStats();
  const unlockedTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  if (!unlockedTitles.includes(title)) return;

  if (state.firebase && statsKey && modularResources.titlesService?.equipTitle) {
    try {
      await modularResources.titlesService.equipTitle(state.firebase, title);
      await loadStudentStats();
      renderUserSummary();
      renderStudentAchievementProfile();
      renderStories();
      renderMyCuentos();
      return;
    } catch (error) {
      console.info("No se pudo equipar el t\u00edtulo con backend.", {
        status: error?.status || "",
        payload: error?.payload || null,
        titleId: title,
        titleName: title,
        error
      });
      if (!isClientEconomyFallbackAllowed()) return;
    }
  }

  if (state.firebase && !isClientEconomyFallbackAllowed()) return;

  state.studentStats = {
    ...stats,
    unlockedTitles,
    currentTitle: title,
    lastUpdated: new Date().toISOString()
  };
  renderUserSummary();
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

  if (state.firebase && isClientEconomyFallbackAllowed()) {
    const { firestore } = state.firebase;
    const db = firestore.getFirestore();
    try {
      await firestore.setDoc(firestore.doc(db, "studentStats", story.authorId), studentStats, { merge: true });
    } catch (e) {}
  } else {
    localStorage.setItem("student_stats_" + story.authorId, JSON.stringify(studentStats));
  }
  state.studentStats = studentStats;
  renderUserSummary();
  for (const challengeId of newlyCompletedChallengeIds) {
    if (state.firebase && modularResources.pergaminsService?.completeChallenge) {
      try {
        await modularResources.pergaminsService.completeChallenge(state.firebase, { challengeId });
        await loadStudentStats();
      } catch (error) {
        console.info("No se pudo completar el desafío con backend.", error);
      }
    } else {
      await addPergaminTransaction({
        type: "earn",
        amount: 60,
        reason: "Desafío narrativo completado",
        message: "Ganaste 60 📜 Pergaminos por completar un desafío narrativo.",
        relatedStoryId: story.id || "",
        actionKey: `challenge:${challengeId}`
      });
    }
  }
  renderStudentAchievementProfile();
  [...new Set(newlyUnlockedTitles)].forEach(showTitleUnlockCard);
}




function closeMagicBook() {
  if (!els.magicBookDialog?.open) return;
  els.magicBookDialog.close();
  if (els.magicBookFrame) els.magicBookFrame.srcdoc = "";
}

els.closeMagicBookBtn?.addEventListener("click", closeMagicBook);
els.magicBookDialog?.addEventListener("close", () => {
  if (els.magicBookFrame) els.magicBookFrame.srcdoc = "";
  document.body.classList.remove("tool-modal-open");
});

function escapeMagicBookScriptValue(value, { templateLiteral = false, htmlContent = false } = {}) {
  let escaped = htmlContent ? escapeHtml(String(value ?? "")) : String(value ?? "");
  escaped = escaped
    .replace(/\\/g, "\\\\")
    .replace(/</g, "\\u003C")
    .replace(/>/g, "\\u003E")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

  if (templateLiteral) {
    return escaped
      .replace(/`/g, "\\`")
      .replace(/\$\{/g, "\\${");
  }

  return escaped
    .replace(/"/g, "\\\"")
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n");
}

function addMagicBookAutoFit(templateHtml) {
  const autoFitStyles = `
    <style id="magic-book-auto-fit-styles">
      .page-scroll {
        overflow-y: hidden !important;
      }
      [id^="body-page-"] {
        overflow: hidden !important;
        overflow-wrap: anywhere;
        word-break: normal;
      }
    </style>
  `;
  const autoFitScript = `
    <script id="magic-book-auto-fit-script">
      (() => {
        const MAX_FONT_SIZE = 33.6;
        const MIN_FONT_SIZE = 6;
        const FONT_STEP = 0.5;

        function contentFits(body, container) {
          const bodyTop = body.getBoundingClientRect().top;
          const containerBottom = container.getBoundingClientRect().bottom;
          const availableHeight = Math.max(0, Math.floor(containerBottom - bodyTop) - 3);
          return body.scrollWidth <= body.clientWidth
            && body.scrollHeight <= availableHeight;
        }

        function fitPageText(body) {
          const container = body.closest(".page-scroll");
          if (!container) return;
          container.scrollTop = 0;
          body.style.setProperty("font-size", MAX_FONT_SIZE + "px", "important");
          body.style.setProperty("line-height", "1.35", "important");

          let fontSize = MAX_FONT_SIZE;
          while (fontSize > MIN_FONT_SIZE && !contentFits(body, container)) {
            fontSize = Math.max(MIN_FONT_SIZE, fontSize - FONT_STEP);
            body.style.setProperty("font-size", fontSize + "px", "important");
            body.style.setProperty("line-height", fontSize < 18 ? "1.2" : "1.35", "important");
          }
          body.dataset.autoFontSize = fontSize.toFixed(1);
          body.dataset.autoFitComplete = contentFits(body, container) ? "true" : "false";
        }

        function fitAllPageText() {
          document.querySelectorAll('[id^="body-page-"]').forEach(fitPageText);
        }

        function scheduleAutoFit() {
          requestAnimationFrame(() => requestAnimationFrame(fitAllPageText));
        }

        document.addEventListener("DOMContentLoaded", scheduleAutoFit);
        window.addEventListener("load", scheduleAutoFit);
        window.addEventListener("resize", scheduleAutoFit);
        if (document.fonts?.ready) document.fonts.ready.then(scheduleAutoFit);
      })();
    </script>
  `;

  return templateHtml
    .replace("</head>", `${autoFitStyles}</head>`)
    .replace("</body>", `${autoFitScript}</body>`);
}

function fillMagicBookTemplate(templateHtml, replacements) {
  const scriptStart = templateHtml.lastIndexOf("<script>");
  const scriptEnd = scriptStart >= 0 ? templateHtml.indexOf("</script>", scriptStart) : -1;
  if (scriptStart < 0 || scriptEnd < 0) throw new Error("La plantilla del libro no contiene su script principal.");

  let markup = templateHtml.slice(0, scriptStart);
  let script = templateHtml.slice(scriptStart, scriptEnd);
  const tail = templateHtml.slice(scriptEnd);

  replacements.forEach(({ token, value, templateLiteral = false, htmlContent = false }) => {
    markup = markup.replaceAll(token, escapeHtml(String(value ?? "")));
    script = script.replaceAll(token, escapeMagicBookScriptValue(value, { templateLiteral, htmlContent }));
  });

  return addMagicBookAutoFit(markup + script + tail);
}

async function openMagicBook(storyId) {
  const story = state.stories.find(s => s.id === storyId);
  if (!story) return;

  const stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  const equippedBookId = stats.equippedMagicBook || "libro_historico_sepia";
  const reward = CLUB_STORE_REWARDS.find(r => r.id === equippedBookId) || CLUB_STORE_REWARDS.find(r => r.id === "libro_historico_sepia");
  const assetUrl = reward ? reward.asset : "assets/libros-3d/libro_historico_sepia.html";

  try {
    const response = await fetch(assetUrl);
    if (!response.ok) throw new Error("No se pudo cargar la plantilla del libro mágico");
    const templateHtml = await response.text();

    const title = cleanDisplayText(story.title || "Sin título");
    const author = cleanDisplayText(story.author || "Anónimo");

    // Dividir texto en 10 partes
    const words = cleanDisplayText(story.body || "").trim().split(/\s+/).filter(Boolean);
    const wordsPerPage = Math.ceil(words.length / 10);
    const replacements = [
      { token: "{{TITULO}}", value: title },
      { token: "{{SUBTITULO}}", value: "Por " + author },
      { token: "{{INSTRUCCION}}", value: "Usa los botones para leer la historia" }
    ];
    
    for (let i = 1; i <= 10; i++) {
      const start = (i - 1) * wordsPerPage;
      const end = start + wordsPerPage;
      const pageWords = words.slice(start, end);
      const pageText = pageWords.length > 0 ? pageWords.join(" ") : "...";

      replacements.push(
        { token: `{{TITULO_PAGINA_${i}}}`, value: `Página ${i}` },
        { token: `{{INFO_PAGINA_${i}}}`, value: pageText, templateLiteral: true, htmlContent: true }
      );
    }

    // Contra portada: mensaje de despedida
    replacements.push(
      { token: "{{TITULO_CONTRAPORTADA}}", value: "¡Gracias por leer! 📖" },
      {
        token: "{{INFO_CONTRAPORTADA}}",
        value: `"${title}" fue escrito por ${author}. Esperamos que lo hayas disfrutado. ¡Sigue leyendo y escribiendo historias increíbles!`
      }
    );
    const filledTemplateHtml = fillMagicBookTemplate(templateHtml, replacements);

    if (els.magicBookDialogTitle) els.magicBookDialogTitle.textContent = reward ? reward.name : "Libro Mágico";
    if (els.magicBookFrame) els.magicBookFrame.srcdoc = filledTemplateHtml;
    
    document.body.classList.add("tool-modal-open");
    if (els.magicBookDialog) els.magicBookDialog.showModal();

  } catch (error) {
    console.error("Error abriendo libro mágico", error);
    showPergaminToast("No se pudo cargar el libro mágico.");
  }
}

// ------------------------------------------------------------
// MI NIVEL – sistema de XP y progreso
// Solo lectura: no modifica datos del usuario
// ------------------------------------------------------------

const TOTAL_TITULOS_MN = 190;
const XP_POR_TITULO_MN = 50;
const NIVEL_MAXIMO_MN  = 50;
const CURVA_MN         = 1.55;
const XP_MAXIMO_MN     = TOTAL_TITULOS_MN * XP_POR_TITULO_MN; // 9500

function mnTitulosParaNivel(nivel) {
  return Math.ceil(TOTAL_TITULOS_MN * Math.pow(nivel / NIVEL_MAXIMO_MN, CURVA_MN));
}

function mnXpActual(titulosDesbloqueados) {
  return titulosDesbloqueados * XP_POR_TITULO_MN;
}

function mnNivelActual(titulosDesbloqueados) {
  let nivel = 0;
  for (let i = 1; i <= NIVEL_MAXIMO_MN; i++) {
    if (titulosDesbloqueados >= mnTitulosParaNivel(i)) {
      nivel = i;
    } else {
      break;
    }
  }
  return nivel;
}

function mnNodoDesdeNivel(nivel) {
  if (nivel <= 0) return 0;
  if (nivel >= NIVEL_MAXIMO_MN) return 55;
  if (nivel % 10 === 0) return nivel + Math.floor(nivel / 10);
  return nivel + Math.floor((nivel - 1) / 10);
}

function mnMundoDesdeNivel(nivel) {
  if (nivel <= 10) return "Mundo I";
  if (nivel <= 20) return "Mundo II";
  if (nivel <= 30) return "Mundo III";
  if (nivel <= 40) return "Mundo IV";
  return "Mundo V";
}

function mnMensajeMotivacional(nivel, titulos) {
  if (titulos === 0) return "Comienza tu aventura desbloqueando tu primer título.";
  if (nivel >= 50)   return "Has completado la aventura literaria. ¡Eres una leyenda del club!";
  if (nivel >= 41)   return "Estás cerca de completar la aventura literaria.";
  if (nivel >= 31)   return "Ya dominas gran parte del camino del escritor.";
  if (nivel >= 21)   return "Tus historias están creciendo con fuerza.";
  if (nivel >= 11)   return "Tu viaje literario ya comenzó a tomar forma.";
  return "Estás dando tus primeros pasos como escritor.";
}

function mnMetaPedagogica(nivel, titulosFaltantes) {
  if (nivel >= NIVEL_MAXIMO_MN) return "Comparte lo que aprendiste con otros escritores del Club.";
  if (titulosFaltantes <= 1) return "Tu próxima meta está cerca.";
  if (nivel >= 20) return "Completa desafíos para desbloquear títulos.";
  if (titulosFaltantes <= 3) return "Sigue escribiendo para avanzar.";
  return "Cada cuento, lectura y desafío fortalece tu camino.";
}

function mnDesafioActual(stats = state.studentStats || getEmptyStudentStats()) {
  const completed = new Set(Array.isArray(stats.completedChallengeIds) ? stats.completedChallengeIds : []);
  const activeChallenges = (state.challenges || [])
    .filter(challenge => challenge?.status === "active" && !completed.has(challenge.id));
  const challenge = activeChallenges[0] || null;
  if (!challenge) {
    return {
      title: "Desafío actual",
      description: "Sigue escribiendo para avanzar en tu camino literario.",
      skill: "Escritura"
    };
  }
  return {
    title: cleanDisplayText(challenge.title || "Desafío actual"),
    description: cleanDisplayText(challenge.description || "Completa este desafío para acercarte a tu próximo título."),
    skill: cleanDisplayText(challenge.skill || challenge.type || "Escritura")
  };
}

function getMiNivelSyncData() {
  const stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  const rawTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  const titulos = new Set(rawTitles).size;
  const nivel = mnNivelActual(titulos);
  return {
    nivel,
    nodo: mnNodoDesdeNivel(nivel),
    mundo: mnMundoDesdeNivel(nivel),
    viewerKey: getCurrentStudentStatsKey() || state.email || state.rut || "anon"
  };
}

function postCurrentMiNivelToMap(retries = [0, 120, 420, 900]) {
  const iframe = document.getElementById("miNivelFrame");
  if (!iframe?.contentWindow) return;
  const data = getMiNivelSyncData();
  retries.forEach(delay => {
    window.setTimeout(() => {
      try {
        iframe.contentWindow.postMessage({ type: "setNivelActual", ...data }, "*");
      } catch (e) {
        console.warn("Error al enviar nivel al mapa:", e);
      }
    }, delay);
  });
}

function renderMiNivel() {
  const container = document.getElementById("miNivelContainer");
  if (!container) return;

  // Leer datos del usuario (solo lectura)
  const stats    = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  const rawTitles = Array.isArray(stats.unlockedTitles) ? stats.unlockedTitles : [];
  const titulos   = new Set(rawTitles).size; // únicos

  // Calcular progreso
  const xp      = mnXpActual(titulos);
  const nivel   = mnNivelActual(titulos);
  const mundo   = mnMundoDesdeNivel(nivel);
  const nodo    = mnNodoDesdeNivel(nivel);
  const mensaje = mnMensajeMotivacional(nivel, titulos);

  const nivelSiguiente     = nivel < NIVEL_MAXIMO_MN ? nivel + 1 : NIVEL_MAXIMO_MN;
  const titulosParaSig     = nivel < NIVEL_MAXIMO_MN ? mnTitulosParaNivel(nivelSiguiente) : TOTAL_TITULOS_MN;
  const titulosParaNivelAnt = nivel > 0 ? mnTitulosParaNivel(nivel) : 0;
  const titulosFaltantes   = Math.max(0, titulosParaSig - titulos);
  const metaPedagogica = mnMetaPedagogica(nivel, titulosFaltantes);
  const desafioActual = mnDesafioActual(stats);

  // Barras de progreso
  const rangoNivel    = titulosParaSig - titulosParaNivelAnt;
  const avanceEnNivel = titulos - titulosParaNivelAnt;
  const pctNivel = nivel >= NIVEL_MAXIMO_MN
    ? 100
    : Math.max(0, Math.min(100, Math.round((avanceEnNivel / (rangoNivel || 1)) * 100)));

  const pctTotal = Math.round((titulos / TOTAL_TITULOS_MN) * 100);

  // Estrellas de nivel
  const estrellas = nivel >= 50 ? "⭐⭐⭐⭐⭐"
    : nivel >= 40 ? "⭐⭐⭐⭐"
    : nivel >= 30 ? "⭐⭐⭐"
    : nivel >= 20 ? "⭐⭐"
    : nivel >= 10 ? "⭐"
    : "✦";

  const mundoKey = mundo.replace(" ", "-").toLowerCase();

  // HTML
  container.innerHTML = `
    <div class="mi-nivel-card mi-nivel-card--${mundoKey}" role="region" tabindex="0" aria-label="Tu progreso">

      <div class="mi-nivel-header">
        <div class="mi-nivel-rank">
          <span class="mi-nivel-stars" aria-hidden="true">${estrellas}</span>
          <span class="mi-nivel-label">NIVEL</span>
          <span class="mi-nivel-number" aria-label="Nivel ${nivel}">${nivel}</span>
        </div>
        <div class="mi-nivel-world-badge">
          <span class="mi-nivel-world-name">${mundo}</span>
          <span class="mi-nivel-node-label">Nodo ${nodo} de 55</span>
        </div>
      </div>

      <p class="mi-nivel-message">${mensaje}</p>
      <p class="mi-nivel-next-goal">${escapeDisplayText(metaPedagogica)}</p>

      <div class="mi-nivel-stats">
        <div class="mi-nivel-stat">
          <span class="mi-nivel-stat-value">${xp.toLocaleString("es-CL")}</span>
          <span class="mi-nivel-stat-label">XP acumulada</span>
          <span class="mi-nivel-stat-total">de ${XP_MAXIMO_MN.toLocaleString("es-CL")} XP</span>
        </div>
        <div class="mi-nivel-stat">
          <span class="mi-nivel-stat-value">${titulos}</span>
          <span class="mi-nivel-stat-label">Títulos desbloqueados</span>
          <span class="mi-nivel-stat-total">de ${TOTAL_TITULOS_MN} totales</span>
        </div>
        <div class="mi-nivel-stat">
          <span class="mi-nivel-stat-value">${nivel < NIVEL_MAXIMO_MN ? titulosFaltantes : "—"}</span>
          <span class="mi-nivel-stat-label">Títulos para siguiente nivel</span>
          <span class="mi-nivel-stat-total">${nivel < NIVEL_MAXIMO_MN ? "(nivel " + nivelSiguiente + ")" : "¡Nivel máximo!"}</span>
        </div>
      </div>

      <div class="mi-nivel-progress-block">
        <div class="mi-nivel-progress-label">
          <span>Progreso nivel ${nivel} → ${nivel < NIVEL_MAXIMO_MN ? nivelSiguiente : nivel}</span>
          <span>${pctNivel}%</span>
        </div>
        <div class="mi-nivel-bar-track" role="progressbar" aria-valuenow="${pctNivel}" aria-valuemin="0" aria-valuemax="100">
          <div class="mi-nivel-bar-fill mi-nivel-bar-fill--level" style="width:${pctNivel}%"></div>
        </div>
      </div>

      <div class="mi-nivel-progress-block">
        <div class="mi-nivel-progress-label">
          <span>Aventura literaria total</span>
          <span>${pctTotal}%</span>
        </div>
        <div class="mi-nivel-bar-track" role="progressbar" aria-valuenow="${pctTotal}" aria-valuemin="0" aria-valuemax="100">
          <div class="mi-nivel-bar-fill mi-nivel-bar-fill--total" style="width:${pctTotal}%"></div>
        </div>
      </div>

      <div class="mi-nivel-challenge" aria-label="Desafío actual">
        <span class="mi-nivel-challenge-kicker">Desafío actual · ${escapeDisplayText(desafioActual.skill)}</span>
        <strong>${escapeDisplayText(desafioActual.title)}</strong>
        <p>${escapeDisplayText(desafioActual.description)}</p>
      </div>

      <div class="mi-nivel-legend" aria-label="Leyenda del mapa">
        <span><i class="mi-nivel-legend-dot mi-nivel-legend-dot--done"></i>Completado</span>
        <span><i class="mi-nivel-legend-dot mi-nivel-legend-dot--current"></i>Actual</span>
        <span><i class="mi-nivel-legend-dot mi-nivel-legend-dot--locked"></i>Próxima meta</span>
      </div>

    </div>
  `;

  // Enviar nivel actual al iframe 3D
  const iframe = document.getElementById("miNivelFrame");
  if (iframe) {
    const sendLevel = () => {
      iframe.contentWindow.postMessage({ type: "setNivelActual", ...getMiNivelSyncData() }, "*");
    };
    // Si ya cargó, enviar; si no, esperar
    try {
      sendLevel();
    } catch (e) {
      console.warn("Error al enviar postMessage directo al mapa:", e);
    }
  }
}

// ── Listener global para recibir listos del mapa e interactuar ─
window.addEventListener("message", (event) => {
  if (event.data && event.data.type === "mapaListo") {
    postCurrentMiNivelToMap();
  }
});

