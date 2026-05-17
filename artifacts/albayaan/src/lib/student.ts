// Demo student session management via localStorage
const STUDENT_KEY = "albayaan_student_id";

export function getStudentId(): string | null {
  return localStorage.getItem(STUDENT_KEY);
}

export function setStudentId(id: string) {
  localStorage.setItem(STUDENT_KEY, id);
}

export function clearStudentId() {
  localStorage.removeItem(STUDENT_KEY);
}
