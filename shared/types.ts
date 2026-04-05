export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export type UserRole = 'admin' | 'voter';
export interface User {
  id: string; // For voters, id will be equal to phone for anti-duplication
  name: string;
  role: UserRole;
  district: string;
  phone: string; // Mandatory for Ghana Anti-Dupe verification
}
export interface Candidate {
  id: string;
  name: string;
  party: string;
  bio: string;
  photoUrl: string;
}
export type ElectionStatus = 'draft' | 'active' | 'closed';
export interface Election {
  id: string;
  title: string;
  description: string;
  status: ElectionStatus;
  targetDistrict: string; // District-based targeting
  candidates: Candidate[];
  votedUserIds: string[]; // List of unique phone strings to prevent double voting
  results: Record<string, number>; // candidateId -> count (Anonymous Tally)
  createdAt: number;
}
export interface VoteReceipt {
  receiptId: string;
  timestamp: number;
  electionId: string;
}
export interface AdminStats {
  totalVoters: number;
  totalVotesCast: number;
  activeElections: number;
  turnoutPercentage: number;
  electionSummaries: Election[];
}