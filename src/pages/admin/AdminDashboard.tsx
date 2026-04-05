import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Users, Gavel, MousePointer2, Percent, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { SEO } from '@/components/SEO';
import type { AdminStats } from '@shared/types';
export function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api<AdminStats>('/api/admin/stats'),
    refetchInterval: 5000
  });
  if (isLoading) return <div className="p-8 font-display animate-pulse text-center">Synchronizing Dashboard Data...</div>;
  if (!stats) return <div className="p-8 text-center text-muted-foreground font-display">Administrative metrics unavailable.</div>;
  const summaries = stats.electionSummaries || [];
  const activeElection = summaries.find(e => e.status === 'active') || summaries[0];
  const chartData = activeElection?.candidates?.map(c => ({
    name: c.name,
    votes: activeElection.results?.[c.id] || 0
  })) || [];
  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  const turnout = stats.totalVoters > 0 ? (stats.totalVotesCast / stats.totalVoters) * 100 : 0;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      <SEO title="Admin Command Center" noindex={true} />
      <div className="space-y-2 text-center md:text-left">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold tracking-tight">Admin Command Center</h1>
        <p className="text-muted-foreground text-base sm:text-lg">Real-time election oversight and analytics.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <Card className="bg-card/50 backdrop-blur shadow-soft border-none hover:ring-1 ring-blue-500/20 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Electoral Roll</CardTitle>
            <Users className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalVoters}</div>
            <p className="text-xs text-muted-foreground mt-1">Verified registered voters</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur shadow-soft border-none hover:ring-1 ring-emerald-500/20 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Total Ballots</CardTitle>
            <MousePointer2 className="h-5 w-5 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalVotesCast}</div>
            <p className="text-xs text-muted-foreground mt-1">Anonymous submissions</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur shadow-soft border-none hover:ring-1 ring-orange-500/20 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Active Polls</CardTitle>
            <Gavel className="h-5 w-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.activeElections}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently receiving votes</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur shadow-soft border-none hover:ring-1 ring-blue-600/20 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Turnout Rate</CardTitle>
            <Percent className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{turnout.toFixed(1)}%</div>
            <div className="w-full h-2 bg-muted mt-3 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full transition-all duration-700" style={{ width: `${turnout}%` }} />
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-none shadow-soft bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Live Vote Distribution</CardTitle>
            <p className="text-sm text-muted-foreground">{activeElection?.title || 'No active polling sessions'}</p>
          </CardHeader>
          <CardContent className="h-[320px] sm:h-[400px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.05} />
                  <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="votes" radius={[6, 6, 0, 0]} barSize={40}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-3 opacity-40">
                <AlertCircle className="h-12 w-12" />
                <p className="text-sm font-medium">Waiting for incoming ballot data...</p>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="border-none shadow-soft bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Candidate Share</CardTitle>
            <p className="text-sm text-muted-foreground">Percentage breakdown of current results</p>
          </CardHeader>
          <CardContent className="h-[320px] sm:h-[400px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={8}
                    dataKey="votes"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-3 opacity-40">
                <AlertCircle className="h-12 w-12" />
                <p className="text-sm font-medium">Analytics pending active participation.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}