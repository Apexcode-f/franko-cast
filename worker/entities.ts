import { IndexedEntity } from "./core-utils";
import type { User, Election, Candidate } from "@shared/types";
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { id: "", name: "", role: 'voter', district: "District A" };
  static seedData: User[] = [
    { id: 'voter-1', name: 'John Doe', role: 'voter', district: 'District 1' },
    { id: 'admin-1', name: 'Jane Admin', role: 'admin', district: 'HQ' }
  ];
}
export class ElectionEntity extends IndexedEntity<Election> {
  static readonly entityName = "election";
  static readonly indexName = "elections";
  static readonly initialState: Election = {
    id: "",
    title: "",
    description: "",
    status: 'draft',
    candidates: [],
    votedUserIds: [],
    results: {},
    createdAt: Date.now()
  };
  static seedData: Election[] = [
    {
      id: 'election-2024',
      title: '2024 Municipal Election',
      description: 'Vote for your local representative for the upcoming term.',
      status: 'active',
      votedUserIds: [],
      results: { 'cand-1': 0, 'cand-2': 0 },
      createdAt: Date.now(),
      candidates: [
        {
          id: 'cand-1',
          name: 'Sarah Jenkins',
          party: 'Progressive Party',
          bio: 'Sarah has over 15 years of experience in urban planning.',
          photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400'
        },
        {
          id: 'cand-2',
          name: 'Robert Chen',
          party: 'Liberty Alliance',
          bio: 'Robert is a small business owner advocating for economic growth.',
          photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400'
        }
      ]
    }
  ];
  async castVote(userId: string, candidateId: string): Promise<string> {
    return await this.mutate(state => {
      if (state.status !== 'active') throw new Error("Election is not active");
      if (state.votedUserIds.includes(userId)) throw new Error("User has already voted in this election");
      const newResults = { ...state.results };
      newResults[candidateId] = (newResults[candidateId] || 0) + 1;
      return {
        ...state,
        votedUserIds: [...state.votedUserIds, userId],
        results: newResults
      };
    }).then(() => crypto.randomUUID());
  }
}