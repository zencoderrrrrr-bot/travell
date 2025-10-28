import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { UserPlus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AddMemberDialogProps {
  tripId: string;
}

export function AddMemberDialog({ tripId }: AddMemberDialogProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const { toast } = useToast();

  const addMemberMutation = useMutation({
    mutationFn: async (data: { email?: string; name?: string; phone?: string }) => {
      return await apiRequest("POST", `/api/trips/${tripId}/members`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "members"] });
      toast({
        title: "Member added",
        description: "The member has been added to the trip.",
      });
      setEmail("");
      setName("");
      setPhone("");
      setOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error adding member",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      addMemberMutation.mutate({ email });
    }
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      addMemberMutation.mutate({ name, phone: phone || undefined });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-member">
          <UserPlus className="h-4 w-4 mr-2" />
          Add Member
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Trip Member</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="email" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email">By Email</TabsTrigger>
            <TabsTrigger value="name">By Name</TabsTrigger>
          </TabsList>
          
          <TabsContent value="email" className="space-y-4">
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Member Email</label>
                <Input
                  type="email"
                  placeholder="friend@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-member-email"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Enter the email address of the person you want to add.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={addMemberMutation.isPending || !email.trim()}
                  className="flex-1"
                  data-testid="button-submit-member"
                >
                  {addMemberMutation.isPending ? "Adding..." : "Add Member"}
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="name" className="space-y-4">
            <form onSubmit={handleNameSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Member Name *</label>
                <Input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="input-member-name"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Enter the name of the person you want to add.
                </p>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Phone (Optional)</label>
                <Input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  data-testid="input-member-phone"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Optional: Add phone number for better identification.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={addMemberMutation.isPending || !name.trim()}
                  className="flex-1"
                  data-testid="button-submit-member-name"
                >
                  {addMemberMutation.isPending ? "Adding..." : "Add Member"}
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
