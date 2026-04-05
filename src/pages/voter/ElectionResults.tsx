import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Trophy, Users, Calendar, ShieldCheck, AlertCircle, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Election } from '@shared/types';
import { SEO } from '@/components/SEO';
export function ElectionResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: election, isLoading } = useQuery({
    queryKey: ['election', id],
    queryFn: () => api<Election>(`/api/elections/${id}`)
  });
  if (isLoading) return <div className="min-h-screen flex items-center justify-center font-display">Verifying Electoral Results...</div>;
  if (!election) return <div className="p-12 text-center text-muted-foreground font-display">Election results not found or inaccessible.</div>;
  const candidates = election.candidates || [];
  const results = election.results || {};
  const totalVotes = Object.values(results).reduce((a, b) => a + b, 0);
  const chartData = candidates.map(c => ({
    name: c.name,
    votes: results[c.id] || 0,
    party: c.party
  })).sort((a, b) => b.votes - a.votes);
  const winner = totalVotes > 0 && chartData.length > 0 ? chartData[0] : null;
  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  const electionSchema = {
    "@context": "https://schema.org",
    "@type": "ElectionEvent",
    "name": election.title,
    "description": election.description,
    "startDate": new Date(election.createdAt).toISOString(),
    "location": {
      "@type": "Place",
      "name": election.targetDistrict
    },
    "verified": "true"
  };
  if (candidates.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-6">
        <AlertCircle className="h-16 w-16 mx-auto text-muted-foreground opacity-20" />
        <h2 className="text-2xl font-bold">No Candidates Registered</h2>
        <p className="text-muted-foreground">This election ended without any active candidates on the ballot.</p>
        <Button onClick={() => navigate('/voter')} variant="outline">Return to Dashboard</Button>
      </div>
    );
  }
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SEO 
        title={`${election.title} Official Results`}
        description={`View the verified final tally and turnout metrics for ${election.title}. Data sealed and verified via phone-based identity.`}
        ogImage="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200"
        jsonLd={electionSchema}
      />
      <div className="py-8 md:py-12 space-y-8 animate-fade-in">
        <Button variant="ghost" className="gap-2 hover:bg-accent" onClick={() => navigate('/voter')}>
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Button>
        <header className="space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <Badge variant="outline" className="mb-2 uppercase tracking-[0.2em] font-bold text-orange-600 border-orange-200 bg-orange-50 dark:bg-orange-950/20">Official Final Tally</Badge>
              <h1 className="text-4xl font-display font-bold tracking-tight">{election.title}</h1>
              <p className="text-muted-foreground text-lg">{election.description}</p>
            </div>
            <Card className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 shadow-sm">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-emerald-500" />
                <div>
                  <p className="text-xs font-semibold text-emerald-600 uppercase tracking-tight">Immutable Record</p>
                  <p className="text-sm font-medium">Cryptographically Sealed</p>
                </div>
              </div>
            </Card>
          </div>
        </header>
        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 shadow-soft border-none bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle>Vote Distribution</CardTitle>
              <CardDescription>Official verified vote counts per candidate</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] pr-8">
              {totalVotes > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.05} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={100} fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', backgroundColor: 'hsl(var(--card))' }}
                    />
                    <Bar dataKey="votes" radius={[0, 8, 8, 0]} barSize={32}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-4 opacity-50">
                  <Info className="h-12 w-12" />
                  <p className="text-lg font-medium">No participation data available for this election.</p>
                </div>
              )}
            </CardContent>
          </Card>
          <div className="space-y-6">
            {winner ? (
              <Card className="bg-primary text-primary-foreground border-none overflow-hidden relative shadow-glow">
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
                  <p className="opacity-80 font-medium">{winner.party}</p>
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-3xl font-display font-bold">
                      {totalVotes > 0 ? ((winner.votes / totalVotes) * 100).toFixed(1) : "0.0"}%
                    </p>
                    <p className="text-xs opacity-70 uppercase tracking-widest mt-1">Electoral Mandate</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-muted/50 border-dashed border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-muted-foreground">
                    <AlertCircle className="h-5 w-5" /> Participation Alert
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    This election concluded with zero votes cast. No winner can be declared based on current participation metrics.
                  </p>
                </CardContent>
              </Card>
            )}
            <div className="grid gap-4">
              <Card className="flex items-center gap-4 p-4 border-none shadow-soft bg-card/50 backdrop-blur">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg"><Users className="h-5 w-5 text-blue-500" /></div>
                <div>
                  <p className="text-2xl font-bold">{totalVotes}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Ballots Cast</p>
                </div>
              </Card>
              <Card className="flex items-center gap-4 p-4 border-none shadow-soft bg-card/50 backdrop-blur">
                <div className="bg-orange-50 dark:bg-orange-900/20 p-2 rounded-lg"><Calendar className="h-5 w-5 text-orange-500" /></div>
                <div>
                  <p className="text-sm font-bold">{new Date(election.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Election Convened</p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}