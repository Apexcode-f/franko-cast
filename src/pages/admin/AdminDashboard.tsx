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
  if (isLoading) return <div className="p-8 font-display animate-pulse">Synchronizing Dashboard Data...</div>;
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      <SEO title="Admin Command Center" noindex />
      <div className="space-y-1">
        <h1 className="text-3xl font-display font-bold tracking-tight">Admin Command Center</h1>
        <p className="text-muted-foreground text-lg">Real-time election oversight and engagement analytics.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card/50 backdrop-blur shadow-soft border-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Electoral Roll</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalVoters}</div>
            <p className="text-xs text-muted-foreground mt-1 font-medium">Verified registered voters</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur shadow-soft border-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Ballots Tracked</CardTitle>
            <MousePointer2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalVotesCast}</div>
            <p className="text-xs text-muted-foreground mt-1 font-medium">Total anonymous submissions</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur shadow-soft border-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Polls</CardTitle>
            <Gavel className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.activeElections}</div>
            <p className="text-xs text-muted-foreground mt-1 font-medium">Currently receiving votes</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur shadow-soft border-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Global Turnout</CardTitle>
            <Percent className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{turnout.toFixed(1)}%</div>
            <div className="w-full h-1.5 bg-muted mt-3 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full transition-all duration-700 ease-out" style={{ width: `${turnout}%` }} />
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="lg:col-span-1 border-none shadow-soft bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-lg">Live Vote Distribution</CardTitle>
            <p className="text-sm text-muted-foreground truncate">{activeElection?.title || 'No election currently polling'}</p>
          </CardHeader>
          <CardContent className="h-[400px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.05} />
                  <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }}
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
                <AlertCircle className="h-10 w-10 text-primary" />
                <p className="text-sm font-medium">Waiting for incoming ballot data...</p>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="lg:col-span-1 border-none shadow-soft bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-lg">Candidate Share</CardTitle>
            <p className="text-sm text-muted-foreground">Percentage breakdown of current results</p>
          </CardHeader>
          <CardContent className="h-[400px]">
            {chartData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="45%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={8}
                      dataKey="votes"
                      stroke="none"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 mt-4 max-w-sm mx-auto">
                  {chartData.map((c, i) => (
                    <div key={c.name} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-xs font-medium truncate">{c.name}</span>
                      <span className="text-xs text-muted-foreground font-mono ml-auto">{c.votes}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-3 opacity-40">
                <AlertCircle className="h-10 w-10 text-primary" />
                <p className="text-sm font-medium">Analytics pending active participation.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}