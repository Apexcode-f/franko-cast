export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export type UserRole = 'admin' | 'voter';
export interface User {
  id: string;
  name: string;
  role: UserRole;
  district: string;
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
  candidates: Candidate[];
  votedUserIds: string[]; // Decoupled from results
  results: Record<string, number>; // candidateId -> count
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