import { IndexedEntity } from "./core-utils";
import type { User, Election } from "@shared/types";
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { 
    id: "", 
    name: "", 
    role: 'voter', 
    district: "", 
    phone: "" 
  };
  static seedData: User[] = [];
}
export class ElectionEntity extends IndexedEntity<Election> {
  static readonly entityName = "election";
  static readonly indexName = "elections";
  static readonly initialState: Election = {
    id: "",
    title: "",
    description: "",
    status: 'draft',
    targetDistrict: "",
    candidates: [],
    votedUserIds: [],
    results: {},
    createdAt: Date.now()
  };
  static seedData: Election[] = [];
  async castVote(userId: string, candidateId: string): Promise<string> {
    return await this.mutate(state => {
      if (state.status !== 'active') throw new Error("Election is not active");
      // userId is now the voter's phone number
      if (state.votedUserIds.includes(userId)) throw new Error("This phone number has already cast a ballot in this election");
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