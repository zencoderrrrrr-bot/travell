import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertParticipantSchema, type InsertParticipant, type Participant, type Trip } from "@shared/schema";
import { Trash2, Plus, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BudgetSplitManagerProps {
  tripId: string;
  trip?: Trip;
}

export function BudgetSplitManager({ tripId, trip }: BudgetSplitManagerProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const { data: participants, isLoading } = useQuery<Participant[]>({
    queryKey: ["/api/participants", tripId],
    enabled: !!tripId,
  });

  const form = useForm<InsertParticipant>({
    resolver: zodResolver(insertParticipantSchema),
    defaultValues: {
      tripId,
      name: "",
      phone: "",
      budgetShare: "0",
    },
  });

  const addParticipantMutation = useMutation({
    mutationFn: async (data: InsertParticipant) => {
      const response = await apiRequest("POST", "/api/participants", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/participants", tripId] });
      toast({
        title: "Participant added",
        description: "Budget allocation updated.",
      });
      form.reset();
      setIsOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add participant",
        variant: "destructive",
      });
    },
  });

  const deleteParticipantMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/participants/${id}`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/participants", tripId] });
      toast({
        title: "Participant removed",
        description: "Budget allocation updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove participant",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertParticipant) => {
    addParticipantMutation.mutate(data);
  };

  const totalBudget = trip ? parseFloat(String(trip.budget)) : 0;
  const totalAllocated = participants?.reduce((sum, p) => sum + parseFloat(String(p.budgetShare)), 0) || 0;
  const remainingBudget = totalBudget - totalAllocated;

  if (isLoading) {
    return <div className="text-muted-foreground">Loading participants...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Budget Split Management
        </CardTitle>
        <CardDescription>
          Manage trip participants and budget allocation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <p className="text-sm text-muted-foreground">Total Budget</p>
            <p className="text-2xl font-bold">${totalBudget.toFixed(2)}</p>
          </div>
          <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg">
            <p className="text-sm text-muted-foreground">Allocated</p>
            <p className="text-2xl font-bold">${totalAllocated.toFixed(2)}</p>
          </div>
          <div className={`p-3 rounded-lg ${remainingBudget >= 0 ? 'bg-orange-50 dark:bg-orange-950' : 'bg-red-50 dark:bg-red-950'}`}>
            <p className="text-sm text-muted-foreground">Remaining</p>
            <p className="text-2xl font-bold">${remainingBudget.toFixed(2)}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-semibold text-sm">Participants</h3>
          {participants && participants.length > 0 ? (
            <div className="space-y-2">
              {participants.map((participant) => {
                const spent = parseFloat(String(participant.totalSpent));
                const allocated = parseFloat(String(participant.budgetShare));
                const remaining = allocated - spent;
                
                return (
                  <div key={participant.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{participant.name}</p>
                      <p className="text-xs text-muted-foreground">{participant.phone}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="secondary">Budget: ${allocated.toFixed(2)}</Badge>
                        <Badge variant="outline">Spent: ${spent.toFixed(2)}</Badge>
                        <Badge className={remaining >= 0 ? "" : "bg-red-600"}>
                          Balance: ${remaining.toFixed(2)}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteParticipantMutation.mutate(participant.id)}
                      disabled={deleteParticipantMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-2">No participants added yet</p>
          )}
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Add Participant
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Trip Participant</DialogTitle>
              <DialogDescription>
                Add a participant and allocate their budget share
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="+1234567890" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="budgetShare"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Budget Share ($)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="0.00"
                          type="number"
                          step="0.01"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={addParticipantMutation.isPending}
                >
                  {addParticipantMutation.isPending ? "Adding..." : "Add Participant"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}