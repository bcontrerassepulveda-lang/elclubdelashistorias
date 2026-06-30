import { cleanName, cleanTitle, cleanUserText } from "../shared/sanitize.js";

export function getStoryId(story = {}) {
  return story.id || story.storyId || "";
}

export function buildStoryRecord({
  id,
  title,
  body,
  user = {},
  role = "student",
  course = "",
  file = null,
  writingModeMetadata = {},
  oracleResults = [],
  oracleQuestion = "",
  characterForges = [],
  equippedFrame = "",
  equippedTitleEffect = "",
  authorDecoration = null,
  now = new Date().toISOString()
} = {}) {
  const storyId = id || crypto.randomUUID();
  return {
    id: storyId,
    title: cleanTitle(title),
    body: cleanUserText(body, { maxLength: 50000 }),
    author: cleanName(user.name || "Anónimo"),
    authorRole: role || "student",
    authorTitle: role === "admin" ? "Administrador" : "",
    authorId: user.email || user.rut || user.name || "",
    authorEmail: user.email || "",
    authorEquippedFrame: equippedFrame || "",
    authorEquippedTitleEffect: equippedTitleEffect || "",
    authorDecoration: normalizeAuthorDecoration(authorDecoration),
    course: course || "",
    status: "published",
    createdAt: now,
    updatedAt: now,
    publishedAt: now,
    oracleResults: Array.isArray(oracleResults) ? [...oracleResults] : [],
    oracleQuestion: cleanUserText(oracleQuestion, { maxLength: 500 }),
    characterForges: Array.isArray(characterForges) ? characterForges.map(character => ({ ...character })) : [],
    ...writingModeMetadata,
    fileName: file?.name || "",
    fileUrl: "",
    fileType: file?.type || "",
    fileSize: file?.size || 0,
    ratingSum: 0,
    ratingCount: 0,
    ratingEvents: [],
    comments: []
  };
}

export function normalizeAuthorDecoration(decoration = null) {
  if (!decoration || typeof decoration !== "object") {
    return {
      equippedTitle: "",
      equippedBadgeId: "",
      equippedBadgeName: "",
      equippedBadgeIcon: ""
    };
  }

  return {
    equippedTitle: cleanUserText(decoration.equippedTitle || "", { maxLength: 120, preserveLineBreaks: false }),
    equippedBadgeId: cleanUserText(decoration.equippedBadgeId || "", { maxLength: 120, preserveLineBreaks: false }),
    equippedBadgeName: cleanUserText(decoration.equippedBadgeName || "", { maxLength: 120, preserveLineBreaks: false }),
    equippedBadgeIcon: cleanUserText(decoration.equippedBadgeIcon || "", { maxLength: 20, preserveLineBreaks: false })
  };
}

export function normalizeStoryData(id, data = {}, { normalizeCharacterForges = value => Array.isArray(value) ? value : [] } = {}) {
  const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString();
  const oracleResults = Array.isArray(data.oracleResults)
    ? data.oracleResults.map(item => ({
        ...item,
        emoji: cleanUserText(item.emoji || "", { maxLength: 20, preserveLineBreaks: false }),
        category: cleanUserText(item.category || "", { maxLength: 80, preserveLineBreaks: false }),
        name: cleanUserText(item.name || "", { maxLength: 120, preserveLineBreaks: false })
      }))
    : [];

  return {
    id,
    ...data,
    title: cleanTitle(data.title || ""),
    body: cleanUserText(data.body || "", { maxLength: 50000 }),
    author: cleanName(data.author || data.authorName || ""),
    course: cleanUserText(data.course || data.curso || "", { maxLength: 120, preserveLineBreaks: false }),
    curso: cleanUserText(data.curso || data.course || "", { maxLength: 120, preserveLineBreaks: false }),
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
    authorDecoration: normalizeAuthorDecoration(data.authorDecoration),
    updatedAt: data.updatedAt || data.createdAt || createdAt,
    comments: Array.isArray(data.comments) ? data.comments : [],
    oracleResults,
    oracleQuestion: cleanUserText(data.oracleQuestion || "", { maxLength: 500 }),
    characterForges: normalizeCharacterForges(data.characterForges, data.characterForge),
    storyType: data.storyType || "",
    collaborativeTemplateId: data.collaborativeTemplateId || "",
    collaborativeTemplateTitle: cleanTitle(data.collaborativeTemplateTitle || ""),
    collaborativePartCount: Number(data.collaborativePartCount || 0),
    collaborativeCurrentPartIndex: Number(data.collaborativeCurrentPartIndex || 0),
    collaborativeStatus: data.collaborativeStatus || "",
    currentAssignedStudentId: cleanUserText(data.currentAssignedStudentId || "", { maxLength: 160, preserveLineBreaks: false }),
    currentAssignedStudentName: cleanName(data.currentAssignedStudentName || ""),
    currentAssignedPartTitle: cleanTitle(data.currentAssignedPartTitle || ""),
    collaborativeAssignments: Array.isArray(data.collaborativeAssignments) ? data.collaborativeAssignments.map(assignment => ({
      ...assignment,
      studentId: cleanUserText(assignment.studentId || "", { maxLength: 160, preserveLineBreaks: false }),
      studentName: cleanName(assignment.studentName || ""),
      partTitle: cleanTitle(assignment.partTitle || ""),
      status: assignment.status || "pending"
    })) : [],
    collaborativeFragments: Array.isArray(data.collaborativeFragments) ? data.collaborativeFragments.map(fragment => ({
      ...fragment,
      partTitle: cleanTitle(fragment.partTitle || ""),
      instruction: cleanUserText(fragment.instruction || "", { maxLength: 1000 }),
      text: cleanUserText(fragment.text || "", { maxLength: 12000 }),
      author: cleanName(fragment.author || "")
    })) : [],
    participantNames: Array.isArray(data.participantNames) ? data.participantNames.map(cleanName) : []
  };
}

export function filterStoriesByCourse(stories = [], course = "") {
  if (!course) return stories;
  return stories.filter(story => (story.course || story.curso || "") === course);
}

export function filterStoriesByAuthor(stories = [], authorId = "") {
  if (!authorId) return stories;
  return stories.filter(story => story.authorId === authorId || story.authorEmail === authorId);
}
