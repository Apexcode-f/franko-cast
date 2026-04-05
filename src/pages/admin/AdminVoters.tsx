import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserCheck, Search, Database, Phone, Shield, Loader2, Upload, FileText, RefreshCw, Trash2, AlertTriangle, MapPin, User } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import type { User as UserType } from '@shared/types';
import { cn } from '@/lib/utils';
export function AdminVoters() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const { data: voters, isLoading, isFetching } = useQuery({
    queryKey: ['voters'],
    queryFn: () => api<UserType[]>('/api/voters')
  });
  const bulkImportMutation = useMutation({
    mutationFn: (data: Partial<UserType>[]) =>
      api<{ imported: number; skipped: number }>('/api/voters/bulk', {
        method: 'POST',
        body: JSON.stringify({ voters: data })
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['voters'] });
      toast.success(`Import complete: ${res.imported} added.`);
    }
  });
  const clearRegistryMutation = useMutation({
    mutationFn: () => api<{ deleted: number }>('/api/voters/clear', { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['voters'] });
      toast.success(`Registry purged successfully.`);
    }
  });
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').filter(l => l.trim());
      const parsed = lines.slice(1).map(line => {
        const parts = line.split(',').map(s => s.trim().replace(/"/g, ''));
        return { name: parts[0], district: parts[1], phone: parts[2] };
      }).filter(v => v.name && v.phone);
      if (parsed.length > 0) bulkImportMutation.mutate(parsed);
    };
    reader.readAsText(file);
  };
  const filteredVoters = (voters ?? []).filter(v => {
    const term = search.toLowerCase();
    // Harden: resilient to null values
    const name = (v.name ?? '').toLowerCase();
    const district = (v.district ?? '').toLowerCase();
    const phone = (v.phone ?? '').toLowerCase();
    return name.includes(term) || district.includes(term) || phone.includes(term);
  });
  const handleExport = () => {
    const csv = [["Name", "District", "Phone"], ...filteredVoters.map(v => [v.name, v.district, v.phone])].map(e => e.join(",")).join("\n");
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; 
    a.download = `voter-registry-${new Date().toISOString().split('T')[0]}.csv`; 
    a.click();
    // Harden: revoke to prevent leaks
    window.URL.revokeObjectURL(url);
    toast.info('Registry exported');
  };
  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['voters'] });
    toast.info('Refreshing registry...');
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Electoral Registry</h1>
          <p className="text-muted-foreground">Monitoring and bulk management of the verified voter roll.</p>
        </div>
        <div className="grid grid-cols-2 sm:flex gap-2 w-full md:w-auto">
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv" className="hidden" />
          <Button variant="outline" className="h-12 sm:h-11 border-blue-200 text-blue-600" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-2" /> Import
          </Button>
          <Button variant="outline" className="h-12 sm:h-11" onClick={handleExport}>
            <Database className="h-4 w-4 mr-2" /> Export
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="h-12 sm:h-11 col-span-2 sm:col-auto">
                <Trash2 className="h-4 w-4 mr-2" /> Purge Roll
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Purge Entire Registry?</AlertDialogTitle>
                <AlertDialogDescription>This action will delete all registered voter identities. This cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive" onClick={() => clearRegistryMutation.mutate()}>Confirm Purge</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search by name, district, or phone..."
            className="pl-12 h-14 bg-card/50 text-base shadow-sm border-none ring-1 ring-border focus-visible:ring-2 focus-visible:ring-blue-500"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" size="icon" className="h-14 w-14 shrink-0" onClick={handleRefresh} disabled={isFetching}>
          <RefreshCw className={cn("h-5 w-5", isFetching && "animate-spin")} />
        </Button>
      </div>
      {/* Desktop Table View */}
      <div className="hidden md:block">
        <Card className="border-none shadow-soft overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Voter Name</TableHead>
                <TableHead>Phone Identity</TableHead>
                <TableHead>District</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary/40" /></TableCell></TableRow>
              ) : filteredVoters.map(voter => (
                <TableRow key={voter.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-medium">{voter.name}</TableCell>
                  <TableCell className="font-mono text-sm text-blue-600">{voter.phone}</TableCell>
                  <TableCell><Badge variant="secondary" className="font-normal">{voter.district}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                      <Shield className="h-3 w-3" /> Verified
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="h-32 bg-muted animate-pulse rounded-2xl" />)
        ) : filteredVoters.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-2xl border-2 border-dashed font-medium">No results found.</div>
        ) : (
          filteredVoters.map(voter => (
            <Card key={voter.id} className="rounded-2xl border-none shadow-soft p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base leading-none mb-1">{voter.name}</h3>
                    <p className="text-sm font-mono text-blue-600">{voter.phone}</p>
                  </div>
                </div>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100">Verified</Badge>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1 border-t">
                <MapPin className="h-3 w-3" /> {voter.district}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}