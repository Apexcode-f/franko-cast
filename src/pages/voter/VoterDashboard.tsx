import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Vote, CheckCircle2, Calendar, LayoutGrid, LogOut } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/useAuthStore';
import type { Election } from '@shared/types';
import { ThemeToggle } from '@/components/ThemeToggle';
export function VoterDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const { data: elections, isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => api<Election[]>('/api/elections'),
    refetchInterval: 10000
  });
  if (!user) {
    navigate('/');
    return null;
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ThemeToggle />
      <div className="py-8 md:py-12 space-y-10">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-display font-bold tracking-tight">Active Elections</h1>
            <p className="text-muted-foreground text-lg">Welcome, {user.name}. You are eligible for {elections?.length ?? 0} elections.</p>
          </div>
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground" onClick={() => { logout(); navigate('/'); }}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </header>
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {elections?.map(election => {
              const hasVoted = election.votedUserIds.includes(user.id);
              return (
                <Card key={election.id} className="group overflow-hidden border-2 transition-all hover:border-blue-500/50 hover:shadow-xl">
                  <div className="h-2 bg-blue-500 w-full" />
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-xl font-bold">{election.title}</CardTitle>
                      {hasVoted && (
                        <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200 gap-1 px-3 py-1">
                          <CheckCircle2 className="h-3 w-3" /> Voted
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="line-clamp-2">{election.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1"><Calendar className="h-4 w-4" /> Open</div>
                      <div className="flex items-center gap-1"><LayoutGrid className="h-4 w-4" /> {election.candidates.length} Candidates</div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      className={`w-full h-12 text-lg ${hasVoted ? 'bg-secondary' : 'bg-blue-600 hover:bg-blue-700'}`}
                      disabled={hasVoted}
                      onClick={() => navigate(`/voter/election/${election.id}`)}
                    >
                      {hasVoted ? 'Ballot Submitted' : 'Cast Your Vote'}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}