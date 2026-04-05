import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserCheck, Search, Database, Phone, Shield, Loader2, Upload, FileText, RefreshCw, Trash2, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import type { User } from '@shared/types';
import { cn } from '@/lib/utils';
export function AdminVoters() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const { data: voters, isLoading, isFetching } = useQuery({
    queryKey: ['voters'],
    queryFn: () => api<User[]>('/api/voters')
  });
  const bulkImportMutation = useMutation({
    mutationFn: (data: Partial<User>[]) =>
      api<{ imported: number; skipped: number }>('/api/voters/bulk', {
        method: 'POST',
        body: JSON.stringify({ voters: data })
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['voters'] });
      toast.success(`Import complete: ${res.imported} added, ${res.skipped} skipped.`);
    },
    onError: (err: any) => toast.error(err.message || 'Bulk import failed')
  });
  const clearRegistryMutation = useMutation({
    mutationFn: () => api<{ deleted: number }>('/api/voters/clear', { method: 'POST' }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['voters'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      toast.success(`Registry purged successfully. Removed ${res.deleted} records.`);
    },
    onError: (err: any) => toast.error(err.message || 'Registry purge failed')
  });
  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['voters'] });
    toast.success('Voter registry refreshed');
  };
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
      if (parsed.length > 0) {
        bulkImportMutation.mutate(parsed);
      } else {
        toast.error('No valid voter records found in CSV');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };
  const exportVoters = () => {
    if (!voters?.length) return;
    const headers = ['Identity ID', 'Full Name', 'District', 'Verified Phone'];
    const csvContent = [headers, ...voters.map(v => [v.id, v.name, v.district, v.phone])]
      .map(row => row.map(f => `"${String(f ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `registry-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Registry exported');
  };
  const filteredVoters = (voters ?? []).filter(v => {
    const term = search.toLowerCase();
    const nameMatch = (v.name ?? '').toLowerCase().includes(term);
    const districtMatch = (v.district ?? '').toLowerCase().includes(term);
    const phoneMatch = (v.phone ?? '').includes(term);
    return nameMatch || districtMatch || phoneMatch;
  });
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Electoral Registry</h1>
          <p className="text-muted-foreground">Monitoring and bulk management of the verified voter roll.</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <Button
            variant="outline"
            size="icon"
            className="h-11 w-11"
            onClick={handleRefresh}
            disabled={isFetching}
          >
            <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} />
          </Button>
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv" className="hidden" />
          <Button
            variant="outline"
            className="gap-2 h-11 border-blue-200 text-blue-600 hover:bg-blue-50"
            onClick={() => fileInputRef.current?.click()}
            disabled={bulkImportMutation.isPending}
          >
            {bulkImportMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Import
          </Button>
          <Button variant="outline" className="gap-2 h-11" onClick={exportVoters} disabled={!voters?.length}>
            <Database className="h-4 w-4" /> Export
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                className="gap-2 h-11"
                disabled={!voters?.length || clearRegistryMutation.isPending}
              >
                {clearRegistryMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                Clear Registry
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <AlertDialogTitle className="text-center text-xl">Purge Electoral Registry?</AlertDialogTitle>
                <AlertDialogDescription className="text-center">
                  This action is irreversible. It will permanently delete <span className="font-bold text-foreground">{voters?.length || 0} verified voter records</span> from the system.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="sm:justify-center">
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive hover:bg-destructive/90"
                  onClick={() => clearRegistryMutation.mutate()}
                >
                  Confirm Purge
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search verified registry (Name, District, Phone)..."
          className="pl-10 h-12 bg-card/50 text-lg"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <Card className="border-none shadow-soft overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[200px]">Phone Identity</TableHead>
              <TableHead>Voter Name</TableHead>
              <TableHead>District</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary/40" /></TableCell></TableRow>
            ) : filteredVoters.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-24">
                  <div className="flex flex-col items-center gap-2 opacity-50">
                    <FileText className="h-10 w-10" />
                    <p className="text-lg font-medium">No records matching your search.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredVoters.map(voter => (
                <TableRow key={voter.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-mono text-sm font-bold text-blue-600">{voter.phone ?? 'Unknown'}</TableCell>
                  <TableCell className="font-medium">{voter.name || 'Anonymous'}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-normal">{voter.district || 'National'}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                      <Shield className="h-3 w-3" /> Verified
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {filteredVoters.length > 0 && (
          <div className="p-4 border-t bg-muted/20 text-xs text-muted-foreground text-center">
            Showing {filteredVoters.length} of {voters?.length || 0} registered identities
          </div>
        )}
      </Card>
    </div>
  );
}