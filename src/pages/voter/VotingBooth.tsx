import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Check, ArrowLeft, ShieldCheck, Printer, RefreshCcw, AlertCircle } from 'lucide-react';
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
    onError: (error: any) => toast.error(error.message || 'Vote submission failed')
  });
  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading Booth...</div>;
  if (!election) return <div>Election not found</div>;
  if (voteMutation.isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-emerald-50 dark:bg-emerald-950/20">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-lg w-full">
          <Card className="border-2 border-emerald-500/50 shadow-2xl text-center p-12 space-y-8 bg-card/50 backdrop-blur">
            <div className="mx-auto w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-emerald-500/20 shadow-xl">
              <Check className="h-10 w-10 text-white" />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">Vote Confirmed</h1>
              <p className="text-muted-foreground">Your ballot has been cast anonymously and registered successfully.</p>
            </div>
            <div className="p-6 rounded-xl bg-muted/50 border border-emerald-200/20 font-mono text-sm break-all">
              <div className="text-xs text-muted-foreground uppercase mb-2">Secure Receipt ID</div>
              {voteMutation.data.receiptId}
            </div>
            <div className="grid gap-3">
              <Button className="w-full gap-2" onClick={() => window.print()} variant="outline"><Printer className="h-4 w-4" /> Print Receipt</Button>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('/voter')}>Return to Dashboard</Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (voteMutation.isError) {
    return (
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        className="min-h-screen flex items-center justify-center p-6 bg-red-50 dark:bg-red-950/20"
      >
        <Card className="max-w-lg w-full border-2 border-red-500/50 shadow-2xl text-center p-12 space-y-8 bg-card/50 backdrop-blur">
          <div className="mx-auto w-20 h-20 bg-red-500 rounded-full flex items-center justify-center shadow-red-500/20 shadow-xl">
            <AlertCircle className="h-10 w-10 text-white" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-destructive">Vote Failed</h1>
            <p className="text-muted-foreground">There was an error submitting your vote. Please try again.</p>
          </div>
          <Button 
            className="w-full bg-red-600 hover:bg-red-700" 
            onClick={() => { voteMutation.reset(); setSelectedId(null); }}
          >
            Clear & Retry
          </Button>
        </Card>
      </motion.div>
    );
  }
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex items-center gap-4 mb-10">
        <Button variant="ghost" size="icon" onClick={() => navigate('/voter')}><ArrowLeft /></Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{election.title}</h1>
          <p className="text-muted-foreground">Select one candidate to cast your vote.</p>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-8 mb-24">
        {election.candidates.map((candidate) => (
          <motion.div 
            key={candidate.id}
            whileHover={{ y: -4 }}
            className="cursor-pointer"
            onClick={() => setSelectedId(candidate.id)}
          >
            <Card className={cn(
              "relative overflow-hidden border-2 transition-all h-full",
              selectedId === candidate.id ? "border-blue-500 ring-2 ring-blue-500/20" : "hover:border-blue-300"
            )}>
              <div className="aspect-[16/9] overflow-hidden">
                <img 
                  src={candidate.photoUrl} 
                  alt={candidate.name} 
                  className="w-full h-full object-cover grayscale-[0.5] hover:grayscale-0 transition-all duration-500" 
                  onError={(e) => { 
                    const target = e.currentTarget; 
                    const name = candidate.name; 
                    target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Candidate')}&size=400&background=6B7280&color=fff`; 
                  }} 
                />
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-bold">{candidate.name}</h3>
                  <Badge variant="outline">{candidate.party}</Badge>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">{candidate.bio}</p>
                {selectedId === candidate.id && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-4 right-4 bg-blue-500 text-white rounded-full p-1 shadow-lg">
                    <Check className="h-5 w-5" />
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {selectedId && (
          <motion.div 
            initial={{ y: 100 }} 
            animate={{ y: 0 }} 
            exit={{ y: 100 }} 
            className="fixed bottom-0 left-0 right-0 p-6 bg-background/80 backdrop-blur-md border-t z-50"
          >
            <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <ShieldCheck className="h-8 w-8 text-blue-500" />
                <div>
                  <span className="text-sm font-medium text-muted-foreground">Selection Ready</span>
                  <p className="font-bold text-lg">{election.candidates.find(c => c.id === selectedId)?.name}</p>
                </div>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="lg" className="px-12 h-14 text-lg font-bold bg-blue-600 hover:bg-blue-700 shadow-blue-500/20 shadow-xl">Cast Final Ballot</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You are about to vote for <span className="font-bold text-foreground">{election.candidates.find(c => c.id === selectedId)?.name}</span>. This action is irreversible and final. Your identity will remain anonymous.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Review Selection</AlertDialogCancel>
                    <AlertDialogAction 
                      className="bg-blue-600 hover:bg-blue-700" 
                      onClick={() => voteMutation.mutate(selectedId)}
                      disabled={voteMutation.isPending}
                    >
                      {voteMutation.isPending ? "Processing..." : "Yes, Confirm My Vote"}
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