import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserCheck, Search, Database, Phone, Shield, Loader2, Upload, FileText } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { User } from '@shared/types';
import { cn } from '@/lib/utils';
export function AdminVoters() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const { data: voters, isLoading } = useQuery({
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
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').filter(l => l.trim());
      // Skip header: Name, District, Phone
      const parsed = lines.slice(1).map(line => {
        const [name, district, phone] = line.split(',').map(s => s.trim().replace(/"/g, ''));
        return { name, district, phone };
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
      .map(row => row.map(f => `"${String(f).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `registry-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Registry exported');
  };
  const filteredVoters = voters?.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.district.toLowerCase().includes(search.toLowerCase()) ||
    v.phone.includes(search)
  );
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Electoral Registry</h1>
          <p className="text-muted-foreground">Monitoring and bulk management of the verified voter roll.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv" className="hidden" />
          <Button
            variant="outline"
            className="gap-2 h-11 flex-1 md:flex-none border-blue-200 text-blue-600 hover:bg-blue-50"
            onClick={() => fileInputRef.current?.click()}
            disabled={bulkImportMutation.isPending}
          >
            {bulkImportMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Import CSV
          </Button>
          <Button className="gap-2 h-11 bg-blue-600 hover:bg-blue-700 flex-1 md:flex-none" onClick={exportVoters}>
            <Database className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>
      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search verified registry..."
          className="pl-10 h-11 bg-card/50"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <Card className="border-none shadow-soft overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Phone Identity</TableHead>
              <TableHead>Voter Name</TableHead>
              <TableHead>District</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto" /></TableCell></TableRow>
            ) : filteredVoters?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-20 text-muted-foreground">No records found.</TableCell></TableRow>
            ) : (
              filteredVoters?.map(voter => (
                <TableRow key={voter.id}>
                  <TableCell className="font-mono text-sm font-bold text-blue-600">{voter.phone}</TableCell>
                  <TableCell className="font-medium">{voter.name}</TableCell>
                  <TableCell>{voter.district}</TableCell>
                  <TableCell className="text-right">
                    <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-50">
                      <Shield className="h-3 w-3 mr-1" /> Verified
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}