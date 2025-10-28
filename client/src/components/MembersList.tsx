import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Crown } from "lucide-react";
import type { TripMember, User } from "@shared/schema";

interface MembersListProps {
  tripId: string;
  members: (TripMember & { user: User })[];
}

export function MembersList({ tripId, members }: MembersListProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Trip Members</h2>
        <Button data-testid="button-add-member">
          <UserPlus className="h-4 w-4 mr-2" />
          Add Member
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((member) => (
          <Card key={member.id} className="hover-elevate" data-testid={`member-card-${member.userId}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                    {member.user.name?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{member.user.name}</p>
                    {member.role === "creator" && (
                      <Crown className="h-4 w-4 text-yellow-500" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{member.user.email}</p>
                  <Badge variant={member.role === "creator" ? "default" : "secondary"} className="mt-2">
                    {member.role === "creator" ? "Organizer" : "Member"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {members.length === 0 && (
        <Card className="p-12">
          <div className="text-center">
            <UserPlus className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No members yet</h3>
            <p className="text-muted-foreground mb-6">
              Invite friends to join your trip
            </p>
            <Button data-testid="button-add-first-member">
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Members
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
