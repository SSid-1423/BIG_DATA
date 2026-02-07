export type ProgrammingLanguage = 
  | 'python' 
  | 'c' 
  | 'cpp' 
  | 'java' 
  | 'javascript' 
  | 'php' 
  | 'go' 
  | 'rust' 
  | 'other';

export type WorkType = 'pdf' | 'text' | 'link';

export interface LabAssignment {
  id: string;
  title: string;
  description: string | null;
  day_number: number;
  programming_language: ProgrammingLanguage;
  code: string | null;
  expected_output_text: string | null;
  expected_output_image: string | null;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  title: string;
  file_url: string;
  file_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Pyq {
  id: string;
  title: string;
  file_url: string;
  file_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentGroup {
  id: string;
  student1_name: string;
  student1_photo: string | null;
  student2_name: string;
  student2_photo: string | null;
  assigned_topic: string;
  work_type: WorkType;
  work_content: string | null;
  research_work: string | null;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  id: string;
  username: string;
  created_at: string;
}

export const PROGRAMMING_LANGUAGES: { value: ProgrammingLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'c', label: 'C' },
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'php', label: 'PHP' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'other', label: 'Other' },
];

export const WORK_TYPES: { value: WorkType; label: string }[] = [
  { value: 'pdf', label: 'PDF' },
  { value: 'text', label: 'Text' },
  { value: 'link', label: 'Link' },
];
