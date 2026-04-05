import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Trophy, Users, Calendar, ShieldCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Election } from '@shared/types';
export function ElectionResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: election, isLoading } = useQuery({
    queryKey: ['election', id],
    queryFn: () => api<Election>(`/api/elections/${id}`)
  });
  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Verifying Results...</div>;
  if (!election) return <div className="p-12 text-center">Results not found</div>;
  const chartData = election.candidates.map(c => ({
    name: c.name,
    votes: election.results[c.id] || 0,
    party: c.party
  })).sort((a, b) => b.votes - a.votes);
  const winner = chartData[0];
  const totalVotes = Object.values(election.results).reduce((a, b) => a + b, 0);
  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-12 space-y-8">
        <Button variant="ghost" className="gap-2" onClick={() => navigate('/voter')}>
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Button>
        <header className="space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <Badge variant="outline" className="mb-2 uppercase tracking-widest text-orange-500 border-orange-200">Official Final Results</Badge>
              <h1 className="text-4xl font-display font-bold tracking-tight">{election.title}</h1>
              <p className="text-muted-foreground text-lg">{election.description}</p>
            </div>
            <Card className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-emerald-500" />
                <div>
                  <p className="text-xs font-semibold text-emerald-600 uppercase">Cryptographically Verified</p>
                  <p className="text-sm font-medium">Results are immutable</p>
                </div>
              </div>
            </Card>
          </div>
        </header>
        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 shadow-soft border-none">
            <CardHeader>
              <CardTitle>Vote Distribution</CardTitle>
              <CardDescription>Visual breakdown of the electoral tally</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] pr-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.1} />
                  <XAxis type="number" fontSize={12} tickLine={false} axisLine={false} hide />
                  <YAxis dataKey="name" type="category" width={100} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))', opacity: 0.2 }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="votes" radius={[0, 8, 8, 0]} barSize={32}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <div className="space-y-6">
            <Card className="bg-primary text-primary-foreground border-none overflow-hidden relative">
              <div className="absolute top-[-20px] right-[-20px] opacity-10">
                <Trophy size={160} />
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-400" /> Winner Declared
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-3xl font-bold">{winner.name}</p>
                <p className="opacity-80">{winner.party}</p>
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-2xl font-bold">{((winner.votes / totalVotes) * 100).toFixed(1)}%</p>
                  <p className="text-xs opacity-70 uppercase">Mandate of Majority</p>
                </div>
              </CardContent>
            </Card>
            <div className="grid gap-4">
              <Card className="flex items-center gap-4 p-4 border-none shadow-soft">
                <div className="bg-blue-50 p-2 rounded-lg"><Users className="h-5 w-5 text-blue-500" /></div>
                <div>
                  <p className="text-2xl font-bold">{totalVotes}</p>
                  <p className="text-xs text-muted-foreground uppercase">Total Turnout</p>
                </div>
              </Card>
              <Card className="flex items-center gap-4 p-4 border-none shadow-soft">
                <div className="bg-orange-50 p-2 rounded-lg"><Calendar className="h-5 w-5 text-orange-500" /></div>
                <div>
                  <p className="text-sm font-bold">{new Date(election.createdAt).toLocaleDateString()}</p>
                  <p className="text-xs text-muted-foreground uppercase">Election Date</p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}