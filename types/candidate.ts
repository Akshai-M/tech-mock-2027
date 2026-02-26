export interface Candidate {
  "User ID": string;
  "Candidate Name": string;
  "Mobile Number": string | number;
  "Candidate mail id": string;
  "Candidate Resume Link": string;
  "Priority": string;
  "YOG": number;
  "Meeting Link": string;
  "Interview Date": string;
  "Interview Time": string;
  "Interview Status": string;
  "Panel Member": string;
  "Self Introduction": string;
  "Project Explanation": string;
  "Communication": string;
  "Final Non tech score\n(cut off - avg 3)": number | string;
  "HTML & CSS Theory": string;
  "HTML Coding-Easy": string;
  "HTML Coding-Medium": string;
  "HTML Coding-Hard": string;
  "HTML Coding Overall Rating": number;
  "Java Script Theory": string;
  "JavaScript Coding-Easy": string;
  "JavaScript Coding-Medium": string;
  "JavaScript Coding-Hard": string;
  "JavaScript Overall Coding\nRating": number;
  "React Theory": string;
  "React Coding-Easy": string;
  "React Coding-Medium": string;
  "React Coding-Hard": string;
  "React Overall Coding\nRating": number;
  "Python Theory": string;
  "Python Coding-Easy": string;
  "Python-Medium": string;
  "Python Coding-Hard": string;
  "Python Overall Coding Rating": number;
  "Node Theory": string;
  "Node Coding-Easy": string;
  "Node Coding-Medium": string;
  "Node Coding-Hard": string;
  "Node Overall Coding Rating": number;
  "SQL Theory": string;
  "SQL Coding-Easy": string;
  "SQL Coding-Medium": string;
  "SQL Coding-Hard": string;
  "SQL Overall Coding\nRating": number;
  "AI Knowledge": string;
  "Overall Tech Rating": number;
  "Overall FE Rating (1-5)\nCutoff - 2.5": number;
  "Overall BE Rating (1-5)\nCutoff - 2.5": number;
  "Overall FS Rating \n(1-10)\nCutoff - 5": number;
  "Final feedback from interviewer": string;
  "Additional Skills ": string;
  "Strongest skill": string;
  "Job Role Prioritisation": string;
  "Interview Recordings": string;
  "College": string;
  "Tier": string;
  "SC Call Date": string;
  "SC Call Status": string;
  "Call Remarks": string;
  [key: string]: string | number;
}

export type FilterOperator = 
  | 'contains' 
  | 'not_contains' 
  | 'equals' 
  | 'not_equals' 
  | 'starts_with' 
  | 'ends_with'
  | 'is_empty'
  | 'is_not_empty'
  | 'greater_than'
  | 'less_than';

export interface ColumnFilter {
  id: string;
  column: string;
  operator: FilterOperator;
  value: string;
  type: 'text' | 'select';
}