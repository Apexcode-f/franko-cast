import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Check, ArrowLeft, ShieldCheck, Printer, RefreshCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/useAuthStore';
import type { Election, VoteReceipt } from '@shared/types';
import { cn } from '@/lib/utils';
import { SEO } from '@/components/SEO';
export function VotingBooth() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: election, isLoading } = useQuery({
    queryKey: ['election', id],
    queryFn: () => api<Election>(`/api/elections/${id}`)
  });
  const voteMutation = useMutation({
    mutationFn: (candidateId: string) =>
      api<VoteReceipt>(`/api/elections/${id}/vote`, {
        method: 'POST',
        body: JSON.stringify({ userId: user?.id, candidateId })
      }),
    onSuccess: () => toast.success('Ballot cast successfully'),
    onError: (error: any) => toast.error(error.message || 'Submission failed')
  });
  if (isLoading) return <div className="min-h-screen flex items-center justify-center font-bold">Entering Secure Booth...</div>;
  if (!election) return <div className="min-h-screen flex items-center justify-center">Session not found.</div>;
  if (voteMutation.isSuccess && voteMutation.data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-emerald-50 dark:bg-emerald-900/10">
        <SEO title="Success" noindex />
        <Card className="max-w-md w-full p-8 sm:p-12 text-center space-y-8 rounded-3xl border-emerald-500/20 shadow-2xl">
          <div className="mx-auto w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-emerald-500/20 shadow-xl">
            <Check className="h-12 w-12" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Vote Confirmed</h1>
            <p className="text-muted-foreground">Your anonymous ballot has been sealed and counted.</p>
          </div>
          <div className="p-5 bg-muted rounded-2xl font-mono text-[10px] sm:text-xs break-all border border-emerald-500/10">
            <span className="block text-muted-foreground mb-1 uppercase font-bold tracking-widest">Receipt ID</span>
            {voteMutation.data.receiptId}
          </div>
          <div className="flex flex-col gap-3">
            <Button className="h-14 text-lg bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('/voter')}>Return Home</Button>
            <Button variant="ghost" onClick={() => window.print()} className="text-muted-foreground"><Printer className="h-4 w-4 mr-2" /> Save PDF Receipt</Button>
          </div>
        </Card>
      </div>
    );
  }
  const selectedCandidate = election.candidates.find(c => c.id === selectedId);
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 pb-36 md:py-12 md:pb-40">
      <SEO title={`Vote: ${election.title}`} />
      <div className="flex items-center gap-4 mb-10">
        <Button variant="ghost" size="icon" onClick={() => navigate('/voter')} className="h-12 w-12">
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{election.title}</h1>
          <p className="text-muted-foreground text-sm">Select one candidate to continue.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {election.candidates.map((candidate) => (
          <motion.div
            key={candidate.id}
            whileTap={{ scale: 0.98 }}
            className="cursor-pointer h-full"
            onClick={() => setSelectedId(candidate.id)}
          >
            <Card className={cn(
              "relative overflow-hidden border-2 transition-all h-full rounded-3xl",
              selectedId === candidate.id ? "border-blue-500 ring-4 ring-blue-500/10" : "hover:border-blue-300"
            )}>
              <div className="aspect-[16/9] overflow-hidden">
                <img
                  src={candidate.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.name)}&size=512`}
                  alt={candidate.name}
                  className={cn("w-full h-full object-cover", selectedId === candidate.id ? "scale-105" : "grayscale-[0.3]")}
                />
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-xl font-bold">{candidate.name}</h3>
                  <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-blue-100">{candidate.party}</Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{candidate.bio}</p>
                {selectedId === candidate.id && (
                  <div className="absolute top-4 right-4 bg-blue-500 text-white rounded-full p-1.5 shadow-lg">
                    <Check className="h-6 w-6" />
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {selectedId && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 p-6 sm:p-8 bg-background/95 backdrop-blur-xl border-t z-50 shadow-2xl pb-[env(safe-area-inset-bottom,24px)]"
          >
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 text-center sm:text-left">
                <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest block mb-1">Final Selection</span>
                  <p className="font-bold text-lg leading-none">{selectedCandidate?.name}</p>
                </div>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="w-full sm:w-auto h-16 sm:h-14 px-12 text-xl font-bold bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-500/20 rounded-2xl">
                    Cast Official Ballot
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-3xl max-h-[90vh] overflow-y-auto">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-2xl">Confirm Your Selection</AlertDialogTitle>
                    <AlertDialogDescription className="text-base">
                      You are about to cast a ballot for <span className="font-bold text-foreground">{selectedCandidate?.name}</span>. This action is cryptographically sealed and cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="gap-3 mt-4">
                    <AlertDialogCancel className="h-12" disabled={voteMutation.isPending}>Change Selection</AlertDialogCancel>
                    <AlertDialogAction
                      className="h-12 bg-blue-600 px-8"
                      disabled={voteMutation.isPending}
                      onClick={(e) => { e.preventDefault(); voteMutation.mutate(selectedId); }}
                    >
                      {voteMutation.isPending ? <RefreshCcw className="h-4 w-4 animate-spin" /> : "Confirm & Seal"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}