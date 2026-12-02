// @placementos/types — shared type definitions for PlacementOS
// Mirrors @schoolos/types conventions: always use `_id` for entity ids.

export type UserRole = 'admin' | 'tpo' | 'faculty' | 'candidate';

export const INTERNAL_INSTITUTE_ID = 'INTERNAL';
export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  username?: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string;
  lastLoginAt?: string;
  instituteId: string;
  employeeId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Institute {
  _id: string;
  name: string;
  code: string;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  createdAt: string;
  updatedAt: string;
}

export type FacultyEmploymentStatus = 'applicant' | 'active' | 'on_leave' | 'suspended' | 'resigned' | 'retired' | 'inactive';
export type FacultyGender = 'male' | 'female' | 'other';

export interface Faculty {
  _id: string;
  instituteId: string;
  fullName: string;
  gender: FacultyGender;
  dateOfBirth?: string;
  employeeId: string;
  photoUrl?: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  /** Admin-issued login address — separate from `email`, the faculty member's own contact address. */
  loginEmail?: string;
  department?: string;
  tracks: string[];
  assignedBatches: string[];
  experienceYears?: number;
  joiningDate?: string;
  employmentStatus: FacultyEmploymentStatus;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Candidate {
  _id: string;
  instituteId: string;
  fullName: string;
  rollNumber: string;
  batch: string;
  department: string;
  email?: string;
  phone?: string;
  placementYear: string;
  status: 'active' | 'inactive' | 'placed';
  /** Academic record used for placement-drive eligibility (set by TPO/admin or CSV import). */
  cgpa?: number;
  activeBacklogs?: number;
  /** Admin/TPO-issued login address — separate from `email`, mirrors Faculty.loginEmail. */
  loginEmail?: string;
  /** Username the student signs in with when their login was bulk-created (their roll number). */
  loginUsername?: string;
  /** Faculty-attached note, editable from the batch roster's edit view only —
   *  never shown on the attendance-marking screen itself. */
  facultyNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCandidateLoginPayload {
  loginEmail: string;
  password: string;
}

// ── Attendance ────────────────────────────────────────────────────────────
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceRecord {
  _id: string;
  instituteId: string;
  candidateId: string;
  batch: string;
  track: string;
  date: string;
  status: AttendanceStatus;
  markedBy: string;
  createdAt: string;
  updatedAt: string;
  note?: string;
}

// ── Leave Requests ───────────────────────────────────────────────────────
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface LeaveRequest {
  _id: string;
  instituteId: string;
  facultyId: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: LeaveStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
  /** Joined in on TPO-facing list/approval endpoints. */
  facultyName?: string;
}

// ── Training Schedule (was Timetable) ───────────────────────────────────
export interface TrainingScheduleEntry {
  _id: string;
  instituteId: string;
  batch: string;
  track: string;
  facultyId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room?: string;
  placementYear: string;
  /** Period slot this entry was placed in, when entered via the timetable grid.
   *  Freeform entries (created before period slots existed, or via the API
   *  directly) may leave this unset — startTime/endTime remain the source of truth. */
  slotId?: string;
  createdAt: string;
  updatedAt: string;
  /** Joined in on grid/master-grid responses. */
  facultyName?: string;
}

// ── Timetable period slots (institute-wide bell schedule) ─────────────────
export interface PeriodSlot {
  _id: string;
  instituteId: string;
  name: string;
  orderIndex: number;
  startTime: string;
  endTime: string;
  isBreak: boolean;
  daysApplicable: number[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePeriodSlotPayload {
  name: string;
  startTime: string;
  endTime: string;
  isBreak?: boolean;
  daysApplicable?: number[];
}

export type UpdatePeriodSlotPayload = Partial<CreatePeriodSlotPayload>;

// ── Timetable conflicts ────────────────────────────────────────────────────
export interface ConflictInfo {
  type: 'faculty_double_booked' | 'room_double_booked';
  dayOfWeek: number;
  slotId?: string;
  startTime: string;
  endTime: string;
  entryIds: string[];
  facultyId?: string;
  facultyName?: string;
  room?: string;
  message: string;
}

// ── Timetable master grid (whole-institute view) ───────────────────────────
export interface MasterGridQuery {
  placementYear: string;
  batch?: string;
}

export interface MasterGridCell {
  dayOfWeek: number;
  slotId: string;
  batch: string;
  entry?: TrainingScheduleEntry;
}

export interface MasterGridResponse {
  slots: PeriodSlot[];
  batches: string[];
  cells: MasterGridCell[];
  conflicts: ConflictInfo[];
}

export interface SetMasterGridCellPayload {
  batch: string;
  track: string;
  facultyId: string;
  dayOfWeek: number;
  slotId: string;
  placementYear: string;
  room?: string;
  /** Existing entry id to update instead of creating a new one — pass when
   *  editing a cell that's already filled. */
  entryId?: string;
}

// ── Timetable substitutes ──────────────────────────────────────────────────
export type SubstituteStatus = 'pending' | 'assigned' | 'cancelled';

export interface TimetableSubstitute {
  _id: string;
  instituteId: string;
  date: string;
  entryId: string;
  originalFacultyId: string;
  substituteFacultyId?: string;
  reason?: string;
  status: SubstituteStatus;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  /** Joined in on list/needs-substitute responses. */
  originalFacultyName?: string;
  substituteFacultyName?: string;
  batch?: string;
  track?: string;
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;
}

export interface CreateSubstitutePayload {
  date: string;
  entryId: string;
  reason?: string;
  substituteFacultyId?: string;
}

export interface UpdateSubstitutePayload {
  substituteFacultyId?: string;
  status?: SubstituteStatus;
  reason?: string;
}

/** A schedule entry on a given date whose faculty is on approved leave and
 *  has no substitute assigned yet — backs the "Needs Substitute" worklist. */
export interface NeedsSubstituteEntry {
  date: string;
  entry: TrainingScheduleEntry;
  facultyName: string;
  leaveRequestId: string;
}

export interface SubstituteSuggestion {
  facultyId: string;
  facultyName: string;
  /** True when this faculty already teaches the same track (best-fit first). */
  sameTrack: boolean;
  /** True when the faculty has no other entry in this day/slot. */
  available: boolean;
}

// ── Module Tracker (was Syllabus Tracker) ────────────────────────────────
export interface TrainingModule {
  _id: string;
  instituteId: string;
  track: string;
  name: string;
  description?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface ModuleProgress {
  _id: string;
  instituteId: string;
  batch: string;
  track: string;
  moduleId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Question Bank ─────────────────────────────────────────────────────────
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionType = 'mcq' | 'short_answer' | 'long_answer' | 'coding' | 'true_false';

export interface QuestionOption {
  text: string;
  isCorrect: boolean;
}

export interface Question {
  _id: string;
  instituteId: string;
  track: string;
  trainingModuleId: string;
  type: QuestionType;
  text: string;
  options?: QuestionOption[];
  answerKey?: string;
  difficulty: QuestionDifficulty;
  imageUrl?: string;
  sourceId?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionSource {
  _id: string;
  instituteId: string;
  track: string;
  trainingModuleId: string;
  fileUrl?: string;
  rawText?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type ExtractionJobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ExtractionJob {
  _id: string;
  instituteId: string;
  sourceId: string;
  status: ExtractionJobStatus;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionPaper {
  _id: string;
  instituteId: string;
  title: string;
  track: string;
  trainingModuleIds: string[];
  questionIds: string[];
  totalMarks: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ── Worksheet Generator ──────────────────────────────────────────────────
export interface Worksheet {
  _id: string;
  instituteId: string;
  title: string;
  track: string;
  trainingModuleId: string;
  questionIds: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ── TPO overview ─────────────────────────────────────────────────────────
export interface TpoOverviewEntry {
  batch: string;
  track: string;
  facultyName: string;
  questionCount: number;
  paperCount: number;
  lastActivityAt?: string;
}

// ── Auth / API envelope ──────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: { message: string; code?: string };
}

export interface AuthUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  instituteId: string;
  mustResetPassword?: boolean;
  mustResetPin?: boolean;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  /** Long-lived token the client trades (with sessionId) for a fresh access token. */
  refreshToken: string;
  sessionId: string;
  user: AuthUser;
  mustResetPassword?: boolean;
  mustResetPin?: boolean;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateMePayload {
  firstName?: string;
  lastName?: string;
}

// ── Question Bank (rich domain) ───────────────────────────────────────────
// The stub Question/QuestionType/QuestionSource/QuestionPaper/Worksheet types above stay as-is
// (additive-only rule) — the real question-bank feature needs a considerably richer shape (AI
// extraction drafts, layout-aware chapter/module capture, figure crops, paper/worksheet assembly),
// so those are added below under distinct names rather than redefining the existing stubs.
// Renames applied vs. the SchoolOS source: class/subject -> batch/track, chapter -> trainingModule.

export type QuestionKind =
  | 'mcq'
  | 'fill_blank'
  | 'true_false'
  | 'assertion_reason'
  | 'very_short'
  | 'short'
  | 'long'
  | 'hots'
  | 'case_study'
  | 'multi_correct'
  | 'match_following'
  | 'one_word'
  | 'competency_based'
  | 'application_based'
  | 'activity_based'
  | 'observation_based'
  | 'diagram_based'
  | 'picture_based'
  | 'label_diagram'
  | 'complete_diagram'
  | 'numerical'
  | 'word_problem'
  | 'oral'
  | 'revision'
  | 'sequence_arrangement'
  | 'odd_one_out'
  | 'passage_based';

export type QuestionBloomsLevel = 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create';

export type ModuleDifficulty = 'easy' | 'moderate' | 'hard';
export type ModulePriority = 'core' | 'important' | 'supplementary';
export type ModuleExtractionStatus = 'unprocessed' | 'processing' | 'processed';

export interface ModuleSubtopicNode {
  subtopicId: string;
  name: string;
  order: number;
}

export interface ModuleTopicNode {
  topicId: string;
  name: string;
  order: number;
  subtopics: ModuleSubtopicNode[];
}

/** Full training-module record used by the question-bank/worksheet-generator features — richer
 * than the base `TrainingModule` (adds topic tree, AI chapter-capture extraction status, etc.),
 * so it's its own type rather than an edit to `TrainingModule`. */
export interface TrainingModuleRecord {
  _id: string;
  instituteId: string;
  batch: string;
  track: string;
  moduleName: string;
  topics: string[];
  topicTree?: ModuleTopicNode[];
  order?: number;
  estimatedPeriods?: number;
  difficulty?: ModuleDifficulty;
  priority?: ModulePriority;
  revisionWeight?: number;
  extractionStatus: ModuleExtractionStatus;
  sourceContentHash?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BankQuestionUsageEntry {
  examId?: string;
  usedAt: string;
}

export interface BankQuestionSourceRef {
  sourceId: string;
  pageNumber?: number;
  blockIndex?: number;
}

/** Points a picture-based question at an actual figure detected in an upload — never a
 * standalone image, always traceable back to the source/page it came from. */
export interface BankQuestionImageRef {
  sourceId: string;
  figureId: string;
}

/** Set instead of imageRef when a question genuinely calls for a picture but none of the
 * uploaded content's detected figures fit. */
export interface BankQuestionImageRequirement {
  imageRequired: true;
  imageSource: 'generated' | 'faculty_upload';
  imagePrompt?: string;
}

/** Rich question-bank question record — distinct from the minimal `Question` stub above. */
export interface BankQuestion {
  _id: string;
  instituteId: string;
  batch: string;
  track: string;
  trainingModuleId: string;
  trainingModuleName: string; // denormalized for display without an extra lookup
  topic?: string;
  topicId?: string;
  subtopicId?: string;
  questionText: string;
  questionType: QuestionKind;
  options?: string[];
  correctAnswer?: string;
  difficulty: QuestionDifficulty;
  marks: number;
  estimatedTimeMinutes: number;
  bloomsLevel: QuestionBloomsLevel;
  keywords: string[];
  source?: string;
  usageHistory: BankQuestionUsageEntry[];
  createdBy: string;
  isDeleted: boolean;
  sourceRef?: BankQuestionSourceRef;
  imageRef?: BankQuestionImageRef;
  imageRequirement?: BankQuestionImageRequirement;
  visualBased: boolean;
}

export interface CreateBankQuestionPayload {
  batch: string;
  track: string;
  trainingModuleName: string;
  topic?: string;
  questionText: string;
  questionType: QuestionKind;
  options?: string[];
  correctAnswer?: string;
  difficulty: QuestionDifficulty;
  marks: number;
  estimatedTimeMinutes: number;
  bloomsLevel: QuestionBloomsLevel;
  keywords?: string[];
  source?: string;
  imageRef?: BankQuestionImageRef;
  imageRequirement?: BankQuestionImageRequirement;
}

export type UpdateBankQuestionPayload = Partial<CreateBankQuestionPayload>;

export interface BankQuestionListOptions {
  page?: number;
  limit?: number;
  batch?: string;
  track?: string;
  trainingModuleId?: string;
  topic?: string;
  difficulty?: QuestionDifficulty;
  questionType?: QuestionKind;
  search?: string;
}

/** One row per batch/track/trainingModule — backs the Question Bank landing view. */
export interface BankQuestionGroup {
  batch: string;
  track: string;
  trainingModuleId: string;
  trainingModuleName: string;
  count: number;
}

export interface BankQuestionGroupListOptions {
  batch?: string;
  track?: string;
  search?: string;
}

// ── Question extraction (AI upload -> draft -> review -> confirm) ────────────

export interface ExtractedQuestionDraft {
  questionText: string;
  questionType: QuestionKind;
  options?: string[];
  correctAnswer?: string;
  difficulty: QuestionDifficulty;
  marks: number;
  estimatedTimeMinutes: number;
  bloomsLevel: QuestionBloomsLevel;
  keywords: string[];
  trainingModuleName: string;
  topic?: string;
  topicId?: string;
  subtopicId?: string;
  source?: string;
  sourceRef?: BankQuestionSourceRef;
  imageRef?: BankQuestionImageRef;
  imageRequirement?: BankQuestionImageRequirement;
}

export interface QuestionExtractionResult {
  sourceType: 'image' | 'pdf_text';
  extracted: ExtractedQuestionDraft[];
  warnings: string[];
  sourceId?: string;
}

/** Faculty-selected controls for a (re-)generation run. */
export interface QuestionGenerationOptions {
  count: number;
  difficulty: QuestionDifficulty | 'mixed';
  languageComplexity?: LanguageComplexity;
  includeImages?: boolean;
}

export type LanguageComplexity = 'auto' | 'simple' | 'standard' | 'advanced';

/** Result of an upload that only transcribes/stores text — no question drafts yet. */
export interface TextExtractionResult {
  sourceId: string;
  sourceType: 'image' | 'pdf_text';
  fileName?: string;
  extractedText: string;
  warnings: string[];
}

export interface ConfirmExtractedQuestionsPayload {
  batch: string;
  track: string;
  questions: ExtractedQuestionDraft[];
}

// ── Structured module capture (layout-aware OCR) ──────────────────────────────

export type BlockConfidence = 'high' | 'review' | 'low';

export interface HeadingBlock {
  type: 'heading';
  level: 1 | 2 | 3;
  text: string;
  confidence?: BlockConfidence;
}

export interface ParagraphBlock {
  type: 'paragraph';
  text: string;
  confidence?: BlockConfidence;
}

export interface ListBlockItem {
  text: string;
  items?: ListBlockItem[];
}

export interface ListBlock {
  type: 'list';
  ordered: boolean;
  items: ListBlockItem[];
  confidence?: BlockConfidence;
}

export interface TableBlock {
  type: 'table';
  caption?: string;
  headers: string[];
  rows: string[][];
  confidence?: BlockConfidence;
}

export interface EquationBlock {
  type: 'equation';
  latex: string;
  displayText?: string;
  confidence?: BlockConfidence;
}

export interface FigureBlock {
  type: 'figure';
  figureNumber?: string;
  caption?: string;
  labels?: string[];
  confidence?: BlockConfidence;
}

export interface NoteBlock {
  type: 'note' | 'quote';
  text: string;
  confidence?: BlockConfidence;
}

export type ContentBlock = HeadingBlock | ParagraphBlock | ListBlock | TableBlock | EquationBlock | FigureBlock | NoteBlock;

// ── Picture-based questions (image-aware generation) ──────────────────────────

/** Fractional (0-1) crop region within the full page image. */
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type FigureType = 'decorative' | 'content_supporting' | 'diagram' | 'chart_table' | 'map' | 'illustration';

export interface PageFigure {
  figureId: string;
  pageNumber: number;
  boundingBox: BoundingBox;
  figureType: FigureType;
  caption?: string;
  description: string;
  usableForQuestion: boolean;
}

export interface ModulePage {
  pageNumber: number;
  blocks: ContentBlock[];
  confidence?: BlockConfidence;
  pageError?: string;
  pageImageFileId?: string;
  figures?: PageFigure[];
}

/** Async batch job covering every page of a module capture. */
export interface ModuleCaptureJobResult {
  documentTitle?: string;
  language?: string;
  pages: ModulePage[];
  totalPages: number;
  completedPages: number;
  questions?: ExtractedQuestionDraft[];
  warnings?: string[];
  sourceId?: string;
}

/** A previously-uploaded photo/PDF whose converted text was saved so it can be re-extracted
 * without re-uploading — distinct from the minimal `QuestionSource` stub above. */
export interface BankQuestionSource {
  _id: string;
  instituteId: string;
  batch: string;
  track: string;
  kind: 'image' | 'pdf_text';
  fileName?: string;
  extractedText: string;
  trainingModuleName?: string;
  documentTitle?: string;
  language?: string;
  pages?: ModulePage[];
  reviewStatus?: 'ready_for_review' | 'saved';
  pageImageFileId?: string;
  figures?: PageFigure[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateBankQuestionSourcePayload {
  trainingModuleName?: string;
  documentTitle?: string;
  pages?: ModulePage[];
  reviewStatus?: 'ready_for_review' | 'saved';
}

// ── Paper generation ───────────────────────────────────────────────────────────

export interface PaperMarksBreakdownEntry {
  marks: number;
  count: number;
}

export interface PaperDifficultyMix {
  easy: number;
  medium: number;
  hard: number;
}

/** A named section (Section A/B/C…) — an alternative to the flat difficultyMix/marksBreakdown
 * pair. When `sections` is present on a config, it drives assembly instead. */
export interface PaperSectionConfig {
  name: string;
  questionTypes: QuestionKind[];
  difficulty?: QuestionDifficulty;
  count: number;
  marksEach: number;
}

export interface PaperGenerationConfig {
  batch: string;
  track: string;
  examType: string;
  trainingModuleIds: string[];
  topicIds?: string[];
  totalMarks: number;
  difficultyMix: PaperDifficultyMix;
  marksBreakdown: PaperMarksBreakdownEntry[];
  sections?: PaperSectionConfig[];
  questionTypes: QuestionKind[];
  durationMinutes?: number;
  languageComplexity?: LanguageComplexity;
  includeAnswerKey?: boolean;
  includeImages?: boolean;
  blackAndWhite?: boolean;
}

export interface PaperValidationResult {
  warnings: string[];
  suggestions: string[];
  coveragePercent: number;
  totalEstimatedTimeMinutes: number;
}

export interface GeneratedPaperSection {
  marks: number;
  name?: string;
  questions: BankQuestion[];
}

/** A question's image, resolved to an actual displayable payload at generation time. */
export interface ResolvedQuestionImage {
  pageImageDataUri: string;
  boundingBox: BoundingBox;
}

/** Assembled question paper — distinct from the minimal `QuestionPaper` stub above. */
export interface GeneratedQuestionPaper {
  _id: string;
  instituteId: string;
  config: PaperGenerationConfig;
  sections: GeneratedPaperSection[];
  totalMarksAssembled: number;
  validation: PaperValidationResult;
  createdBy: string;
  resolvedImages?: Record<string, ResolvedQuestionImage>;
  createdAt: string;
  updatedAt: string;
}

/** Minimal institute branding used when printing a paper/worksheet header. */
export interface InstituteSettings {
  instituteName: string;
}

// ── Worksheet Generator (rich domain) ─────────────────────────────────────────

export type GeneratedWorksheetType = 'practice' | 'homework' | 'revision' | 'hots' | 'olympiad' | 'remedial';
/** 'photo_upload' is a faculty member's own worksheet, attached as-is (a photo or PDF of a
 *  physical sheet they already have) — no AI authoring involved, just digitized and shared. */
export type WorksheetSourceType = 'module_bank' | 'content_upload' | 'photo_upload';

export interface BankWorksheetQuestion {
  questionId?: string;
  questionText: string;
  questionType: QuestionKind;
  options?: string[];
  difficulty: QuestionDifficulty;
  estimatedTimeMinutes: number;
  keywords: string[];
  isNew?: boolean;
  imageRef?: BankQuestionImageRef;
  imageRequirement?: BankQuestionImageRequirement;
}

/** Rich worksheet record — distinct from the minimal `Worksheet` stub above. */
export interface GeneratedWorksheet {
  _id: string;
  instituteId: string;
  facultyId: string;
  batch: string;
  track: string;
  trainingModuleIds: string[];
  trainingModuleNames: string[];
  worksheetType: GeneratedWorksheetType;
  title: string;
  questions: BankWorksheetQuestion[];
  sourceType?: WorksheetSourceType;
  sourceContent?: string;
  aiReview?: string;
  /** photo_upload only — the uploaded file's URL and original name. */
  attachmentUrl?: string;
  attachmentFileName?: string;
  createdBy: string;
  resolvedImages?: Record<string, ResolvedQuestionImage>;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateWorksheetPayload {
  title?: string;
  questions?: {
    questionText: string;
    options?: string[] | null;
    difficulty: QuestionDifficulty;
    estimatedTimeMinutes: number;
  }[];
}

export interface GenerateWorksheetPayload {
  batch: string;
  track: string;
  trainingModuleIds: string[];
  worksheetType: GeneratedWorksheetType;
  questionCount: number;
  languageComplexity?: LanguageComplexity;
  includeImages?: boolean;
}

export interface GenerateWorksheetFromContentPayload {
  batch: string;
  track: string;
  moduleName: string;
  contentText: string;
  worksheetType: GeneratedWorksheetType;
  questionCount: number;
  languageComplexity?: LanguageComplexity;
}

export interface WorksheetDraft {
  config: GenerateWorksheetPayload;
  questions: BankWorksheetQuestion[];
  resolvedImages?: Record<string, ResolvedQuestionImage>;
}

export interface WorksheetFromContentDraft {
  questions: BankWorksheetQuestion[];
  aiReview: string;
}

export interface SaveWorksheetPayload {
  batch: string;
  track: string;
  trainingModuleIds: string[];
  worksheetType: GeneratedWorksheetType;
  title: string;
  questions: BankWorksheetQuestion[];
  addNewToBank: boolean;
  sourceType?: WorksheetSourceType;
  moduleName?: string;
  sourceContent?: string;
  aiReview?: string;
}

export interface WorksheetListOptions {
  page?: number;
  limit?: number;
  batch?: string;
  track?: string;
  trainingModuleId?: string;
  worksheetType?: GeneratedWorksheetType;
}

// ── TPO Dashboard ─────────────────────────────────────────────────────────
export type TpoAlertType = 'low_attendance' | 'upcoming_event' | 'pending_leave';
export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface TpoAlert {
  id: string;
  type: TpoAlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  actionUrl?: string;
}

export interface TpoUpcomingEvent {
  id: string;
  title: string;
  eventType: string;
  startDate: string;
  isAllDay: boolean;
  startTime?: string;
}

export interface TpoCandidateStats {
  total: number;
  active: number;
  placed: number;
}

export interface TpoFacultyStats {
  total: number;
  active: number;
}

export interface TpoAttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number; // 0-100
}

export interface TpoAttendanceStats {
  today: TpoAttendanceSummary;
  weeklyAvgRate: number;
}

export interface TpoTrainingScheduleStats {
  published: number;
  draft: number;
}

export interface TpoDashboardData {
  candidates: TpoCandidateStats;
  faculty: TpoFacultyStats;
  attendance: TpoAttendanceStats;
  trainingSchedule: TpoTrainingScheduleStats;
  pendingLeaveRequests: number;
  upcomingEvents: TpoUpcomingEvent[];
  alerts: TpoAlert[];
  generatedAt: string;
}

export interface TpoBriefingSummary {
  summary: string;
  generatedAt: string;
}

/** Per-batch/track attendance rate, lowest-first — powers AttendanceInsightsCard. */
export interface TpoAttendanceInsight {
  batch: string;
  track: string;
  rate: number; // 0-100
  total: number;
}

export interface FacultyOnLeave {
  leaveRequestId: string;
  facultyId: string;
  facultyName: string;
  fromDate: string;
  toDate: string;
}

export interface TpoFacultySummaryData {
  date: string;
  total: number;
  active: number;
  onLeave: FacultyOnLeave[];
  presentCount: number;
}

// ── Leave Request payloads ────────────────────────────────────────────────
export interface CreateLeaveRequestPayload {
  fromDate: string;
  toDate: string;
  reason: string;
}

export interface RejectLeaveRequestPayload {
  reviewNote?: string;
}

// ── Attendance workspace support types ────────────────────────────────────
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface MarkAttendancePayload {
  candidateId: string;
  batch: string;
  track: string;
  date: string;
  status: AttendanceStatus;
  note?: string;
}

export interface BulkAttendancePayload {
  batch: string;
  track: string;
  date: string;
  records: Array<{ candidateId: string; status: AttendanceStatus; note?: string }>;
}

export interface UpdateAttendancePayload {
  status?: AttendanceStatus;
  note?: string;
}

export interface AttendanceListOptions {
  page?: number;
  limit?: number;
  batch?: string;
  track?: string;
  candidateId?: string;
  status?: AttendanceStatus;
  dateFrom?: string;
  dateTo?: string;
}

export interface CandidateHistoryOptions {
  page?: number;
  limit?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface AttendanceSummaryOptions {
  batch?: string;
  track?: string;
  candidateId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
}

export interface BatchAttendanceOverviewRow {
  batch: string;
  track: string;
  facultyName?: string;
  totalCandidates: number;
  present: number;
  absent: number;
}

export interface BatchAttendanceOverview {
  date: string;
  batches: BatchAttendanceOverviewRow[];
  totals: { totalBatches: number; totalPresent: number; totalAbsent: number };
}

export interface FacultyAttendanceOverviewRow {
  facultyId: string;
  fullName: string;
  department?: string;
  status: 'present' | 'absent' | 'not_marked';
}

export interface FacultyAttendanceOverview {
  date: string;
  faculty: FacultyAttendanceOverviewRow[];
  totals: { totalFaculty: number; present: number; absent: number };
}

// ── Faculty workspace ("my day") ──────────────────────────────────────────
export interface FacultyWorkspaceSelf {
  _id: string;
  instituteId: string;
  fullName: string;
  employeeId: string;
  email?: string;
  phone?: string;
  department?: string;
  tracks: string[];
  assignedBatches: string[];
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface TodayBatchSession {
  scheduleId: string;
  batch: string;
  track: string;
  startTime: string;
  endTime: string;
  room?: string;
  attendanceMarked: boolean;
  attendanceCount: number;
  totalCandidates: number;
}

export interface FacultyWeekEntry {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  track: string;
  batch: string;
  room?: string;
  scheduleId: string;
}

export interface FacultyWorkspaceData {
  faculty: FacultyWorkspaceSelf;
  todaySessions: TodayBatchSession[];
  todayDayOfWeek: number;
  weekSchedule: Array<{ dayOfWeek: number; entries: FacultyWeekEntry[] }>;
  attendanceSummary: {
    sessionsMarkedToday: number;
    totalSessionsToday: number;
  };
  generatedAt: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// ── Candidate Portal ─────────────────────────────────────────────────────
// Everything below backs the candidate-facing (student) side of the app:
// resume, interview/aptitude practice, company-tagged prep, proctored tests,
// and a read-only LeetCode stats pull. Kept as its own dedicated content
// model (PracticeQuestion/PracticeSheet) rather than retrofitted onto the
// faculty-authored BankQuestion/Worksheet machinery — the two serve
// different authors and different integrity requirements (a candidate must
// never be able to see a Test's answer key, whereas the question bank's
// AI-extraction/paper-generation pipeline has no such constraint).
// ═══════════════════════════════════════════════════════════════════════════

// ── Resume / Candidate Profile ────────────────────────────────────────────

export interface ResumeEducationEntry {
  degree: string;
  institution: string;
  year: string;
  score?: string;
}

export interface ResumeExperienceEntry {
  company: string;
  role: string;
  duration: string;
  description?: string;
}

export interface ResumeProjectEntry {
  title: string;
  description?: string;
  techStack: string[];
  link?: string;
}

export interface ResumeLinks {
  github?: string;
  linkedin?: string;
  portfolio?: string;
}

export interface ResumeCertificationEntry {
  name: string;
  issuer?: string;
  year?: string;
  link?: string;
}

export interface CandidateProfile {
  _id: string;
  instituteId: string;
  candidateId: string;
  headline?: string;
  summary?: string;
  phone?: string;
  location?: string;
  education: ResumeEducationEntry[];
  experience: ResumeExperienceEntry[];
  projects: ResumeProjectEntry[];
  skills: string[];
  certifications: ResumeCertificationEntry[];
  links: ResumeLinks;
  leetcodeUsername?: string;
  resumeFileUrl?: string;
  resumeFileName?: string;
  createdAt: string;
  updatedAt: string;
}

export type SaveCandidateProfilePayload = Partial<Omit<CandidateProfile, '_id' | 'instituteId' | 'candidateId' | 'createdAt' | 'updatedAt' | 'resumeFileUrl' | 'resumeFileName'>>;

export interface LeetCodeBadge {
  id: string;
  name: string;
  /** Absolute URL — relative LeetCode paths are resolved server-side. */
  iconUrl: string;
}

export interface LeetCodeStats {
  username: string;
  ranking?: number;
  totalSolved: number;
  totalQuestions: number;
  easySolved: number;
  easyTotal: number;
  mediumSolved: number;
  mediumTotal: number;
  hardSolved: number;
  hardTotal: number;
  badgeCount: number;
  /** Best-effort — LeetCode's public API doesn't label which badge is most recent, so this is badges[0]. */
  recentBadge?: LeetCodeBadge;
  /** Day-start unix seconds (as string) → submission count, for the current LeetCode calendar year. */
  submissionCalendar: Record<string, number>;
  totalActiveDays: number;
  /** Longest run of consecutive active days found within the returned calendar window (not all-time). */
  maxStreak: number;
  fetchedAt: string;
}

// ── Practice Library (PI / GD / Aptitude / Reasoning / Company) ──────────

export type PracticeCategory = 'aptitude' | 'reasoning' | 'pi' | 'gd' | 'company';
export type PracticeQuestionType = 'mcq' | 'open_ended';
export type PracticeDifficulty = 'easy' | 'medium' | 'hard';
/** Who can see a practice question: everyone, specific batches, or hand-picked students. */
export type PracticeAudience = 'all' | 'batches' | 'students';

export interface PracticeQuestion {
  _id: string;
  instituteId: string;
  category: PracticeCategory;
  /** Set when category is 'company' — e.g. "TCS", "Infosys", "Google". */
  companyName?: string;
  questionText: string;
  questionType: PracticeQuestionType;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  /** Talking points for open-ended PI/GD prep — never "graded", just guidance. */
  guidancePoints?: string[];
  difficulty?: PracticeDifficulty;
  tags: string[];
  audience?: PracticeAudience;
  /** Batches that can see the question when audience is 'batches'. */
  batches?: string[];
  /** Candidate ids that can see the question when audience is 'students'. */
  candidateIds?: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePracticeQuestionPayload {
  category: PracticeCategory;
  companyName?: string;
  questionText: string;
  questionType: PracticeQuestionType;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  guidancePoints?: string[];
  difficulty?: PracticeDifficulty;
  tags?: string[];
  audience?: PracticeAudience;
  batches?: string[];
  candidateIds?: string[];
}

export type UpdatePracticeQuestionPayload = Partial<CreatePracticeQuestionPayload>;

/** Bulk-(re)assign who can see a set of existing practice questions. */
export interface AssignPracticeQuestionsPayload {
  questionIds: string[];
  audience: PracticeAudience;
  batches?: string[];
  candidateIds?: string[];
}

export interface PracticeQuestionListOptions {
  category?: PracticeCategory;
  companyName?: string;
  difficulty?: PracticeDifficulty;
  search?: string;
  page?: number;
  limit?: number;
}

/** Distinct company names in use — backs the company-filter chip list. */
export interface PracticeCompanyList {
  companies: string[];
}

export interface PracticeSheet {
  _id: string;
  instituteId: string;
  title: string;
  batch: string;
  category: PracticeCategory;
  questionIds: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePracticeSheetPayload {
  title: string;
  batch: string;
  category: PracticeCategory;
  questionIds: string[];
}

// ── Data Import (bulk CSV/Excel upload with AI-assisted column mapping) ────
export type ImportType = 'training-schedule' | 'faculty' | 'candidates';
export type ImportStatus = 'mapping' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'rolled_back';
export type ImportRowStatus = 'pending' | 'valid' | 'invalid' | 'duplicate' | 'created' | 'skipped';
export type DuplicateStrategy = 'skip' | 'overwrite' | 'create';

export interface ImportField {
  field: string;
  label: string;
  required: boolean;
  description?: string;
}

export type ImportTemplates = Record<ImportType, ImportField[]>;

export interface ImportRow {
  rowNumber: number;
  raw: Record<string, string>;
  mapped: Record<string, unknown>;
  errors: string[];
  status: ImportRowStatus;
  entityId?: string;
}

export interface ImportSession {
  _id: string;
  instituteId: string;
  importType: ImportType;
  originalFileName: string;
  totalRows: number;
  status: ImportStatus;
  rawHeaders: string[];
  columnMapping: Record<string, string>;
  duplicateStrategy: DuplicateStrategy;
  rows: ImportRow[];
  createdEntityIds: string[];
  errorMessage?: string;
  createdBy: string;
  confirmedAt?: string;
  rolledBackAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Proctored Tests ────────────────────────────────────────────────────────

export type TestStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected';
export type TestQuestionType = 'mcq' | 'short_answer' | 'coding';
export type TestAssignmentTargetType = 'batch' | 'candidates';
export type TestAssignmentStatus = 'active' | 'closed';

/** Languages a coding question can be attempted/judged in — kept intentionally
 *  small (Judge0's latest runtime for each) rather than exposing its full catalog. */
export type CodingLanguage = 'python' | 'java' | 'c' | 'cpp' | 'javascript';

export interface TestCase {
  input: string;
  expectedOutput: string;
  /** Hidden cases are never sent to the candidate's client and only run at final submit. */
  hidden: boolean;
}

/** A named block of questions inside a test (e.g. "Aptitude MCQ", "Coding Round") —
 *  candidates move between sections with tabs, like an Unstop/HackerRank assessment. */
export interface TestSection {
  title: string;
  description?: string;
  /** Question pool: how many of this section's questions each candidate gets, drawn at random
   *  per attempt. Unset (or ≥ the section's question count) means every candidate gets all. */
  pickCount?: number;
}

/** A question as frozen into a Test at creation time — deliberately a snapshot,
 *  not a live BankQuestion reference, so editing/deleting a bank question can
 *  never change a test candidates have already started. */
export interface TestQuestionSnapshot {
  questionText: string;
  questionType: TestQuestionType;
  options?: string[];
  correctAnswer?: string;
  marks: number;
  /** Index into the test's `sections` — 0 when the test has a single section. */
  sectionIndex?: number;
  /** Coding questions only, below. */
  allowedLanguages?: CodingLanguage[];
  starterCode?: Partial<Record<CodingLanguage, string>>;
  testCases?: TestCase[];
  /** Aptitude-style grouping, all optional — unset defaults to a single "General" section
   *  in the result-analysis breakdown. Lets one Test mix e.g. Numerical/Verbal/Reasoning
   *  sections the way a placement mock test does. */
  section?: string;
  topic?: string;
  subTopic?: string;
  level?: QuestionDifficulty;
}

/** Same snapshot, minus the answer key — what a candidate's client receives. */
export type TestQuestionForCandidate = Omit<TestQuestionSnapshot, 'correctAnswer'>;

export interface Test {
  _id: string;
  instituteId: string;
  title: string;
  track?: string;
  /** Opportunity-style overview shown on the candidate's start screen. */
  description?: string;
  /** Rules/instructions shown before the candidate starts. */
  instructions?: string;
  sections?: TestSection[];
  questions: TestQuestionSnapshot[];
  totalMarks: number;
  durationMinutes: number;
  /** Number of proctoring violations tolerated before an attempt auto-submits. */
  violationLimit: number;
  /** Fullscreen exits tolerated (the test pauses until fullscreen is restored); the next exit
   *  ends the attempt. */
  allowedFullscreenExits: number;
  /** Whether the candidate must keep a camera on / share their entire screen. Lab PCs often
   *  have no webcam, so either can be turned off per test. */
  requireCamera: boolean;
  requireScreenShare: boolean;
  status: TestStatus;
  /** Set only when the test was AI-drafted from uploaded/pasted content. */
  contentName?: string;
  topic?: string;
  aiGenerated?: boolean;
  aiReview?: string;
  reviewNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTestPayload {
  title: string;
  track?: string;
  description?: string;
  instructions?: string;
  sections?: TestSection[];
  questions: TestQuestionSnapshot[];
  durationMinutes: number;
  violationLimit: number;
  allowedFullscreenExits?: number;
  requireCamera?: boolean;
  requireScreenShare?: boolean;
}

export interface GenerateTestDraftPayload {
  title: string;
  track?: string;
  contentName: string;
  topic: string;
  sourceContent: string;
  mcqCount: number;
  shortAnswerCount: number;
  durationMinutes: number;
  violationLimit: number;
}

export interface ReviewTestPayload {
  decision: 'approved' | 'rejected';
  reviewNote?: string;
}

/** A sendout of one approved paper — to a batch, or to a named list of candidates. An approved
 *  paper can have many of these over time (different batches, different semesters). */
export interface TestAssignment {
  _id: string;
  instituteId: string;
  testId: string;
  targetType: TestAssignmentTargetType;
  /** Set iff targetType === 'batch'. */
  batch?: string;
  /** Set iff targetType === 'candidates'. */
  candidateIds?: string[];
  scheduledAt?: string;
  /** Whether staff have sent out an access code yet. */
  codeIssued: boolean;
  status: TestAssignmentStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

/** A TestAssignment plus enough of its paper's content to render a list row without a
 *  second round-trip — backs the TPO assignments list and the Messages "send access code" picker. */
export interface TestAssignmentWithTest extends TestAssignment {
  testTitle: string;
  track?: string;
  totalMarks: number;
  durationMinutes: number;
  questionCount: number;
}

export interface CreateAssignmentPayload {
  targetType: TestAssignmentTargetType;
  batch?: string;
  candidateIds?: string[];
  scheduledAt?: string;
}

/** What a candidate sees in their test list / when starting one — one row per active
 *  TestAssignment they're eligible for. `_id` is the assignment id: that's what you start. */
export interface TestForCandidate {
  _id: string;
  title: string;
  description?: string;
  instructions?: string;
  sectionCount: number;
  batch?: string;
  track?: string;
  totalMarks: number;
  durationMinutes: number;
  violationLimit: number;
  requireCamera: boolean;
  requireScreenShare: boolean;
  questionCount: number;
  scheduledAt?: string;
  /** Whether staff have sent out an access code yet — the test can't be started until they do,
   *  even after `scheduledAt` has passed. */
  codeIssued: boolean;
  /** Set once the candidate has an attempt in progress or submitted for this assignment. */
  attemptStatus?: TestAttemptStatus;
  /** Set once the candidate's attempt has been scored (i.e. submitted). */
  score?: number;
}

export type TestAttemptStatus = 'in_progress' | 'submitted';
export type TestViolationType =
  | 'tab_switch'
  | 'window_blur'
  | 'fullscreen_exit'
  | 'copy_paste'
  | 'right_click'
  | 'devtools'
  | 'no_face'
  | 'screen_share_stopped'
  | 'extension_detected'
  | 'multiple_screens';

export interface TestViolation {
  type: TestViolationType;
  at: string;
  detail?: string;
}

/** The result of the candidate's last explicit "Submit code" on a coding question — run
 *  against every test case (hidden included). Reused at final scoring when the code hasn't
 *  changed since, so the final submit doesn't have to re-judge it. */
export interface CodeSubmission {
  code: string;
  language: CodingLanguage;
  passedCount: number;
  totalCount: number;
  submittedAt: string;
}

export interface TestAnswer {
  questionIndex: number;
  selectedOption?: string;
  answerText?: string;
  /** Coding questions only. */
  code?: string;
  language?: CodingLanguage;
  submission?: CodeSubmission;
}

export type QuestionResultStatus = 'correct' | 'wrong' | 'partial' | 'skipped' | 'not_viewed';

/** Best-effort device/network fingerprint captured at `start()` — mirrors the "IP Address /
 *  OS Used / Browser Used" fields on a proctoring platform's result screen. */
export interface TestProctoringInfo {
  ipAddresses: string[];
  os?: string;
  browser?: string;
}

/** Per-question outcome, computed and persisted once at submit time so the result-analysis
 *  screen doesn't need to re-grade the attempt on every view. */
export interface TestQuestionResult {
  questionIndex: number;
  status: QuestionResultStatus;
  marksObtained: number;
}

export interface TestAttempt {
  _id: string;
  instituteId: string;
  testId: string;
  assignmentId: string;
  candidateId: string;
  startedAt: string;
  submittedAt?: string;
  autoSubmitted: boolean;
  answers: TestAnswer[];
  violations: TestViolation[];
  score?: number;
  status: TestAttemptStatus;
  /** Question indexes the candidate's client reported as displayed at least once — powers the
   *  "Not Viewed" vs "Skipped" distinction in result analysis. Best-effort telemetry, not
   *  security-relevant. */
  viewedQuestionIndexes?: number[];
  proctoring?: TestProctoringInfo;
  /** Incremented each time the candidate re-enters an already-started (not yet submitted)
   *  attempt — mirrors a proctoring platform's "Resume Count". */
  resumeCount?: number;
  /** Set once at submit — see TestQuestionResult. */
  questionResults?: TestQuestionResult[];
  /** Why the attempt was ended by the system/staff rather than by the candidate. */
  terminationReason?: string;
}

/** One line in an attempt's audit trail — everything that happened, with where it came from. */
export type TestAttemptEventType =
  | 'started'
  | 'resumed'
  | 'session_takeover'
  | 'session_blocked'
  | 'ip_changed'
  | 'violation'
  | 'code_submitted'
  | 'submitted'
  | 'auto_submitted'
  | 'force_submitted'
  | 'new_device_allowed';

export interface TestAttemptEvent {
  type: TestAttemptEventType;
  at: string;
  ip?: string;
  /** Short device fingerprint: OS · browser. */
  device?: string;
  detail?: string;
}

/** Staff "live monitor" row for one candidate on one test. */
export interface TestMonitorRow {
  attemptId?: string;
  candidateId: string;
  candidateName: string;
  rollNumber?: string;
  email?: string;
  batch?: string;
  assignmentLabel?: string;
  status: 'not_started' | 'in_progress' | 'submitted' | 'auto_submitted';
  /** In progress and heard from within the last ~45s. */
  online: boolean;
  lastSeenAt?: string;
  startedAt?: string;
  submittedAt?: string;
  score?: number;
  totalMarks: number;
  answeredCount: number;
  questionCount: number;
  currentIp?: string;
  ipAddresses: string[];
  ipChanges: number;
  sessionCount: number;
  resumeCount: number;
  os?: string;
  browser?: string;
  violationCount: number;
  violationsByType: Partial<Record<TestViolationType, number>>;
  fullscreenExits: number;
  tabSwitches: number;
  terminationReason?: string;
  /** Session lock is waiting on staff because the candidate tried to resume from a new network. */
  newDeviceBlocked: boolean;
  /** Violations and events merged, oldest first. */
  timeline: TestAttemptEvent[];
}

export interface TestMonitor {
  testId: string;
  title: string;
  track?: string;
  totalMarks: number;
  durationMinutes: number;
  violationLimit: number;
  allowedFullscreenExits: number;
  questionCount: number;
  poolSize: number;
  generatedAt: string;
  rows: TestMonitorRow[];
}

/** Candidate client heartbeat reply — tells a stale/overridden window to stop. */
export interface TestHeartbeatResult {
  status: TestAttemptStatus;
  autoSubmitted: boolean;
  terminationReason?: string;
}

/** Returned once a candidate starts a test — the question set (no answer keys) plus the attempt id. */
export interface StartTestAttemptResult {
  attempt: TestAttempt;
  title: string;
  description?: string;
  instructions?: string;
  sections: TestSection[];
  questions: TestQuestionForCandidate[];
  durationMinutes: number;
  violationLimit: number;
  allowedFullscreenExits: number;
  requireCamera: boolean;
  requireScreenShare: boolean;
  /** Fullscreen exits already used on this attempt (survives a resume). */
  fullscreenExitsUsed: number;
  serverTime: string;
}

export interface SubmitAnswerPayload {
  questionIndex: number;
  selectedOption?: string;
  answerText?: string;
  /** Coding questions only. */
  code?: string;
  language?: CodingLanguage;
}

/** Candidate-facing "Run" — executes against a coding question's visible sample
 *  test cases only. Never persists an answer or affects scoring. */
export interface RunCodePayload {
  code: string;
  language: CodingLanguage;
  /** When set, runs once against this stdin instead of the sample test cases. */
  customInput?: string;
}

export type SubmitCodePayload = Omit<RunCodePayload, 'customInput'>;

export type RunCodeStatus = 'ok' | 'compile_error' | 'runtime_error' | 'timeout' | 'not_configured';

export interface RunCodeCaseResult {
  hidden: boolean;
  passed: boolean;
  input: string;
  expectedOutput: string;
  stdout: string;
  stderr: string;
}

export interface RunCodeResult {
  status: RunCodeStatus;
  /** Populated when status is 'compile_error' — a syntax error surfaced before any case runs. */
  compileError?: string;
  results: RunCodeCaseResult[];
  allPassed: boolean;
  /** Populated only for a custom-input run. */
  custom?: { stdout: string; stderr: string; status: string; time?: string };
}

/** "Submit code" — judged against every test case. Hidden cases come back with their
 *  input/expected/output blanked so the candidate only learns pass/fail for them. */
export interface SubmitCodeResult extends RunCodeResult {
  passedCount: number;
  totalCount: number;
}

export interface LogViolationPayload {
  type: TestViolationType;
  detail?: string;
}

export interface LogViolationResult {
  violationCount: number;
  limit: number;
  autoSubmitted: boolean;
  fullscreenExitsUsed: number;
  allowedFullscreenExits: number;
  /** Human-readable reason when this violation ended the attempt. */
  terminationReason?: string;
}

/** TPO/faculty-facing attempt review — includes the answer key and per-question correctness. */
export interface TestAttemptReview {
  attempt: TestAttempt;
  candidateName: string;
  test: Test;
  /** Which sendout this attempt came from — a batch name or "N students". */
  assignmentLabel?: string;
}

export interface MarkViewedPayload {
  questionIndex: number;
}

// ── Result & Analysis (Examly-style breakdown for one attempt) ──────────────────

/** One row per section (or per subject/topic/subtopic, reused across the count-wise and
 *  marks-wise breakdowns) — topper/average/least are computed across every submitted attempt
 *  for the same test. */
export interface TestSectionPerformance {
  section: string;
  totalMarks: number;
  myScore: number;
  topperScore: number;
  averageScore: number;
  leastScore: number;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  partial: number;
  skipped: number;
  notViewed: number;
}

export interface TestTopicAnalysisRow {
  subject: string;
  topic: string;
  subTopic: string;
  accuracy: number;
  correct: number;
  partial: number;
  wrong: number;
  skipped: number;
  notViewed: number;
  total: number;
}

/** One question as shown on the Sections tab — the candidate's answer plus the answer key,
 *  for TPO/faculty eyes only. */
export interface TestResultAnalysisQuestion {
  questionIndex: number;
  section: string;
  questionText: string;
  questionType: TestQuestionType;
  options?: string[];
  correctAnswer?: string;
  selectedOption?: string;
  answerText?: string;
  marks: number;
  marksObtained: number;
  status: QuestionResultStatus;
  level?: QuestionDifficulty;
  topic?: string;
  subTopic?: string;
}

/** The full Result & Analysis payload for one candidate's attempt — backs
 *  TestResultAnalysisPage's Summary and Sections tabs. */
export interface TestResultAnalysis {
  candidateName: string;
  candidateEmail?: string;
  batch?: string;
  testTitle: string;
  track?: string;
  ipAddresses: string[];
  tabSwitches: number;
  violationCount: number;
  autoSubmitted: boolean;
  os?: string;
  browser?: string;
  durationSeconds: number;
  startedAt: string;
  submittedAt?: string;
  resumeCount: number;
  totalMarks: number;
  myScore: number;
  sections: TestSectionPerformance[];
  totalRow: TestSectionPerformance;
  topPerforming: string[];
  leastPerforming: string[];
  countWiseAnalysis: TestTopicAnalysisRow[];
  marksWiseAnalysis: TestTopicAnalysisRow[];
  questions: TestResultAnalysisQuestion[];
}

export interface StartTestPayload {
  /** The one-time code a staff member sent the candidate in a notification. */
  accessCode: string;
}

/** Staff action: (re)generates an assignment's access code and sends it, as a notification,
 *  to exactly these candidates (must be within the assignment's target). */
export interface SendAccessCodePayload {
  candidateIds: string[];
}

// ── Notifications ────────────────────────────────────────────────────────────

export type NotificationType = 'test_access_code' | 'staff_message' | 'placement_drive';
export type NotificationRecipientRole = 'candidate' | 'faculty';
/** 'high' forces the recipient to acknowledge it (a blurred, unskippable overlay +
 *  notification sound) before they can use their dashboard; 'normal' is a regular
 *  inbox item. */
export type NotificationPriority = 'normal' | 'high';

/** Staff action: a free-form one-way announcement to chosen candidates and/or faculty. */
export interface SendStaffMessagePayload {
  candidateIds: string[];
  facultyIds: string[];
  title: string;
  body: string;
  priority: NotificationPriority;
}

export interface Notification {
  _id: string;
  type: NotificationType;
  title: string;
  body: string;
  relatedTestId?: string;
  priority: NotificationPriority;
  broadcastId?: string;
  readAt?: string;
  acknowledgedAt?: string;
  createdAt: string;
}

/** Staff-facing: one row per "Send Message" action, with how many of its recipients
 *  have acknowledged it so far (meaningful for 'high' priority — 'normal' ones don't
 *  require acknowledgment, so this is 0/total for those). */
export interface NotificationBroadcastSummary {
  broadcastId: string;
  title: string;
  body: string;
  priority: NotificationPriority;
  audience: NotificationRecipientRole[];
  recipientCount: number;
  acknowledgedCount: number;
  createdAt: string;
}

export interface NotificationBroadcastRecipient {
  recipientId: string;
  recipientRole: NotificationRecipientRole;
  name: string;
  acknowledgedAt?: string;
  readAt?: string;
}

// ── Academic Plan (syllabus-driven, distinct from module-based Training Plan) ────

export type AcademicPlanSessionStatus = 'planned' | 'completed' | 'skipped';

export interface AcademicPlanSession {
  lectureNumber: number;
  week: number;
  date: string;
  title: string;
  description?: string;
  status: AcademicPlanSessionStatus;
  manuallyEdited?: boolean;
}

export interface AcademicPlan {
  _id: string;
  instituteId: string;
  facultyId: string;
  batch: string;
  track: string;
  title: string;
  syllabusText: string;
  totalLectures: number;
  totalWeeks: number;
  startDate: string;
  sessions: AcademicPlanSession[];
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateAcademicPlanPayload {
  batch: string;
  track: string;
  title?: string;
  syllabusText: string;
  totalLectures: number;
  totalWeeks: number;
  startDate?: string;
}

export interface EditAcademicPlanSessionPayload {
  lectureNumber: number;
  title?: string;
  description?: string;
  week?: number;
  date?: string;
  status?: AcademicPlanSessionStatus;
}

export interface AddAcademicPlanSessionPayload {
  title: string;
  description?: string;
  week: number;
  date: string;
}

// ── Shared content extraction (paste-or-upload, used by Academic Plan / Worksheet / Test) ──

export interface ExtractContentResult {
  text: string;
  fileName?: string;
}

// ── Trainer Feedback (replaces the Google Form + Excel export workflow) ───
export interface TrainerFeedbackRatings {
  subjectKnowledge: number;
  teachingQuality: number;
  communication: number;
  punctuality: number;
}

export interface TrainerFeedback {
  _id: string;
  instituteId: string;
  facultyId: string;
  candidateId: string;
  batch: string;
  track: string;
  isAnonymous: boolean;
  ratings: TrainerFeedbackRatings;
  overallRating: number;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTrainerFeedbackPayload {
  facultyId: string;
  track: string;
  isAnonymous: boolean;
  ratings: TrainerFeedbackRatings;
  comment?: string;
}

/** A trainer the logged-in candidate can submit feedback for, joined from their batch's
 *  training schedule. One row per (trainer, track) pair — a trainer teaching a student
 *  more than one subject gets a separate feedback prompt per subject. */
export interface TrainerFeedbackEligibleTrainer {
  facultyId: string;
  facultyName: string;
  department?: string;
  track: string;
  alreadySubmitted: boolean;
}

export interface TrainerFeedbackListFilters {
  facultyId?: string;
  batch?: string;
  track?: string;
  from?: string;
  to?: string;
}

/** TPO/Principal-facing feedback row — the in-app replacement for the raw Excel export.
 *  candidateName is omitted whenever the student chose to submit anonymously. */
export interface TrainerFeedbackListItem extends TrainerFeedback {
  facultyName: string;
  candidateName?: string;
}

export interface TrainerFeedbackOverviewItem {
  facultyId: string;
  facultyName: string;
  department?: string;
  responseCount: number;
  overallRating: number;
  avgByCriterion: TrainerFeedbackRatings;
}
// ── Placement drives ──────────────────────────────────────────────────────────

export type DriveJobType = 'full_time' | 'internship' | 'internship_ppo';
export type DriveStatus = 'draft' | 'open' | 'closed' | 'completed';
export type DriveRoundType = 'aptitude' | 'technical' | 'coding' | 'group_discussion' | 'interview' | 'hr' | 'other';

export interface DriveRound {
  name: string;
  type: DriveRoundType;
  scheduledAt?: string;
  /** Sent when editing: this round's position before the edit, so recorded results follow it. */
  from?: number;
}

/** Who may apply. Empty lists mean "no restriction" on that dimension. */
export interface DriveEligibility {
  minCgpa?: number;
  maxBacklogs?: number;
  departments: string[];
  batches: string[];
  placementYears: string[];
  /** Students already holding a full-time/PPO offer can't apply (a "one student, one job" policy). */
  excludePlaced: boolean;
}

export interface PlacementDrive {
  _id: string;
  companyName: string;
  companyWebsite?: string;
  roleTitle: string;
  description?: string;
  jobType: DriveJobType;
  /** Annual CTC in lakhs (LPA) — full-time / PPO conversion. */
  ctcLpa?: number;
  /** Monthly stipend in rupees — internships. */
  stipendPerMonth?: number;
  location?: string;
  eligibility: DriveEligibility;
  rounds: DriveRound[];
  applicationDeadline?: string;
  driveDate?: string;
  status: DriveStatus;
  applicantCount: number;
  selectedCount: number;
  createdAt: string;
  updatedAt: string;
}

export type CreatePlacementDrivePayload = Omit<PlacementDrive, '_id' | 'status' | 'applicantCount' | 'selectedCount' | 'createdAt' | 'updatedAt'>;

/** Optional fields an edit can clear by sending `null`; leaving a key out keeps its value. */
export type ClearableDriveField = 'companyWebsite' | 'description' | 'ctcLpa' | 'stipendPerMonth' | 'location' | 'applicationDeadline' | 'driveDate';
export type UpdatePlacementDrivePayload = Partial<Omit<CreatePlacementDrivePayload, ClearableDriveField>> & {
  [K in ClearableDriveField]?: CreatePlacementDrivePayload[K] | null;
};

/** applied → shortlisted (cleared ≥1 round) → selected, or rejected at any round; withdrawn by the student. */
export type DriveApplicationStatus = 'applied' | 'shortlisted' | 'selected' | 'rejected' | 'withdrawn';
export type DriveRoundResult = 'pending' | 'cleared' | 'rejected' | 'absent';

export interface DriveRoundOutcome {
  roundIndex: number;
  result: DriveRoundResult;
  updatedAt: string;
}

export interface DriveApplication {
  _id: string;
  driveId: string;
  candidateId: string;
  candidateName: string;
  rollNumber: string;
  department: string;
  batch: string;
  email?: string;
  cgpa?: number;
  activeBacklogs?: number;
  status: DriveApplicationStatus;
  roundResults: DriveRoundOutcome[];
  offerCtcLpa?: number;
  appliedAt: string;
  updatedAt: string;
}

export interface PlacementDriveDetail {
  drive: PlacementDrive;
  applications: DriveApplication[];
  /** Students who meet the criteria but haven't applied — the TPO's "chase these" number. */
  eligibleNotApplied: number;
}

export interface DriveForCandidate extends PlacementDrive {
  eligible: boolean;
  ineligibleReasons: string[];
  myApplication?: Pick<DriveApplication, '_id' | 'status' | 'roundResults' | 'offerCtcLpa' | 'appliedAt'>;
}

export interface SetDriveStatusPayload {
  status: DriveStatus;
}

export interface RecordRoundResultPayload {
  applicationIds: string[];
  roundIndex: number;
  result: DriveRoundResult;
}

export interface SetApplicationStatusPayload {
  applicationIds: string[];
  status: Exclude<DriveApplicationStatus, 'withdrawn'>;
  /** Only with status 'selected' — defaults to the drive's CTC. */
  offerCtcLpa?: number;
}

export interface PlacementStats {
  placementYear?: string;
  totalStudents: number;
  placedStudents: number;
  placementRate: number;
  totalOffers: number;
  internshipOffers: number;
  highestCtcLpa: number;
  averageCtcLpa: number;
  medianCtcLpa: number;
  activeDrives: number;
  totalDrives: number;
  byDepartment: { department: string; total: number; placed: number; rate: number }[];
  byCompany: { companyName: string; roleTitle: string; offers: number; ctcLpa?: number; jobType: DriveJobType }[];
}

// ── Student logins (bulk creation / reset) ───────────────────────────────────

/** Creates logins for every student without one — the given ids, or a whole batch, or everyone. */
export interface BulkCreateLoginsPayload {
  candidateIds?: string[];
  batch?: string;
  /** Email each student their login ID and password (students with an email on record). */
  emailCredentials?: boolean;
}

export interface ResetLoginPasswordPayload {
  /** Email the new password to the student instead of (or as well as) showing it here. */
  emailCredentials?: boolean;
}

/** A freshly issued credential — the plain password exists only in this response. */
export interface IssuedCredential {
  candidateId: string;
  fullName: string;
  rollNumber: string;
  batch: string;
  /** What the student types in the login box (roll number, or email for older logins). */
  loginId: string;
  password: string;
  /** Set when the credentials were emailed — the address they went to. */
  emailedTo?: string;
  /** Set when emailing was asked for but didn't happen, e.g. "No email on record". */
  emailError?: string;
}

export interface BulkCreateLoginsResult {
  created: IssuedCredential[];
  skipped: { fullName: string; rollNumber: string; reason: string }[];
}
