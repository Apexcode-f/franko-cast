import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Trophy, Users, Calendar, ShieldCheck, AlertCircle, Info, RefreshCw } from 'lucide-react';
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
  const { data: election, isLoading, isError } = useQuery({
    queryKey: ['election', id],
    queryFn: () => api<Election>(`/api/elections/${id}`),
    retry: 2
  });
  const chartData = useMemo(() => {
    if (!election) return [];
    const candidates = election.candidates || [];
    const results = election.results || {};
    return candidates
      .map(c => ({
        name: c.name,
        votes: results[c.id] || 0,
        party: c.party
      }))
      .sort((a, b) => b.votes - a.votes);
  }, [election]);
  const totalVotes = useMemo(() => {
    if (!election?.results) return 0;
    return Object.values(election.results).reduce((a, b) => a + b, 0);
  }, [election]);
  const winner = useMemo(() => {
    if (totalVotes === 0 || chartData.length === 0) return null;
    if (chartData.length > 1 && chartData[0].votes === chartData[1].votes) return null;
    return chartData[0];
  }, [chartData, totalVotes]);
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <RefreshCw className="h-8 w-8 animate-spin text-orange-500" />
        <p className="font-display font-medium text-muted-foreground">Verifying Electoral Results...</p>
      </div>
    );
  }
  if (isError || !election) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-6">
        <AlertCircle className="h-16 w-16 text-destructive opacity-50" />
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Results Unavailable</h2>
          <p className="text-muted-foreground max-w-md">The electoral results for this session could not be retrieved from the FrankoCast registry.</p>
        </div>
        <Button onClick={() => navigate('/voter')} variant="outline">Return to Dashboard</Button>
      </div>
    );
  }
  const COLORS = ['#f97316', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  const electionSchema = {
    "@context": "https://schema.org",
    "@type": "ElectionEvent",
    "name": election.title,
    "description": election.description,
    "startDate": new Date(election.createdAt).toISOString(),
    "location": {
      "@type": "Place",
      "name": election.targetDistrict || "National"
    },
    "verified": "true"
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SEO
        title={`${election.title} | FrankoCast Verified Results`}
        description={`View official tally for ${election.title}. Data sealed via FrankoCast phone identity.`}
        ogImage="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200"
        jsonLd={electionSchema}
      />
      <div className="py-8 md:py-12 space-y-8 animate-fade-in">
        <Button variant="ghost" className="gap-2 group" onClick={() => navigate('/voter')}>
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </Button>
        <header className="space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1">
              <Badge variant="outline" className="mb-2 uppercase tracking-widest font-bold text-orange-600 border-orange-200 bg-orange-50 dark:bg-orange-950/20">
                Official Certification
              </Badge>
              <h1 className="text-4xl font-display font-bold tracking-tight">{election.title}</h1>
              <p className="text-muted-foreground text-lg max-w-2xl">{election.description}</p>
            </div>
            <Card className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 shadow-sm shrink-0">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-emerald-500" />
                <div>
                  <p className="text-xs font-bold text-emerald-600 uppercase">Immutable Tally</p>
                  <p className="text-sm font-medium">FrankoCast Sealed</p>
                </div>
              </div>
            </Card>
          </div>
        </header>
        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 shadow-soft border-none bg-card/50 backdrop-blur min-h-[450px]">
            <CardHeader>
              <CardTitle>Vote Distribution</CardTitle>
              <CardDescription>Verified FrankoCast counts per candidate</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px] pr-8">
              {totalVotes > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.05} />
                    <XAxis type="number" hide />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={100}
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: 'hsl(var(--foreground))' }}
                    />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', backgroundColor: 'hsl(var(--card))' }}
                    />
                    <Bar dataKey="votes" radius={[0, 4, 4, 0]} barSize={28}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-4 opacity-40">
                  <Info className="h-12 w-12" />
                  <p className="text-lg font-medium">No participation data in the FrankoCast ledger.</p>
                </div>
              )}
            </CardContent>
          </Card>
          <div className="space-y-6">
            {winner ? (
              <Card className="bg-orange-600 text-white border-none overflow-hidden relative shadow-glow">
                <div className="absolute top-[-20px] right-[-20px] opacity-10 rotate-12">
                  <Trophy size={160} />
                </div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-yellow-400" /> Declared Winner
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 relative z-10">
                  <p className="text-3xl font-bold">{winner.name}</p>
                  <p className="opacity-80 font-medium text-lg">{winner.party}</p>
                  <div className="mt-6 pt-4 border-t border-white/10">
                    <p className="text-4xl font-display font-bold">
                      {((winner.votes / totalVotes) * 100).toFixed(1)}%
                    </p>
                    <p className="text-[10px] opacity-70 uppercase tracking-widest mt-1 font-bold">FrankoCast Mandate</p>
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}