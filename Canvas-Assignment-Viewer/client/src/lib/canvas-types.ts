export interface CanvasCourse {
  id: number;
  name: string;
  course_code: string;
  enrollment_state: string;
}

export interface CanvasSubmission {
  id: number;
  score: number | null;
  missing: boolean;
  late: boolean;
  workflow_state: 'unsubmitted' | 'submitted' | 'graded' | 'pending_review';
}

export interface CanvasAssignment {
  id: number;
  course_id: number;
  name: string;
  description: string;
  due_at: string | null;
  unlock_at: string | null;
  lock_at: string | null;
  points_possible: number;
  has_submitted_submissions: boolean;
  submission?: CanvasSubmission;
  html_url: string;
}

export interface AppSettings {
  baseUrl: string;
  token: string;
}
