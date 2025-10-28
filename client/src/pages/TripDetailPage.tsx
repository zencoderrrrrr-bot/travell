import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Trip, Expense, Location as LocationType, TripMember, User } from "@shared/schema";
import { Calendar, MapPin, DollarSign, Users, Sparkles, Download, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { ExpenseList } from "@/components/ExpenseList";
import { AddExpenseDialog } from "@/components/AddExpenseDialog";
import { TripMap } from "@/components/TripMap";
import { MembersList } from "@/components/MembersList";
import { AddMemberDialog } from "@/components/AddMemberDialog";
import { AIRecommendations } from "@/components/AIRecommendations";
import { BudgetSplitManager } from "@/components/BudgetSplitManager";
import { StopsManager } from "@/components/StopsManager";

export default function TripDetailPage() {
  const [, params] = useRoute("/trips/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");

  const tripId = params?.id;

  const { data: trip, isLoading: tripLoading } = useQuery<Trip>({
    queryKey: ["/api/trips", tripId],
    enabled: !!tripId,
  });

  const { data: expenses } = useQuery<Expense[]>({
    queryKey: ["/api/expenses", tripId],
    enabled: !!tripId,
  });

  const { data: locations } = useQuery<LocationType[]>({
    queryKey: ["/api/locations", tripId],
    enabled: !!tripId,
  });

  const { data: members } = useQuery<(TripMember & { user: User })[]>({
    queryKey: ["/api/trips", tripId, "members"],
    enabled: !!tripId,
  });

  const downloadPDFMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/trips/${tripId}/export-pdf`, {});
    },
    onSuccess: (response: any) => {
      if (response.pdfBase64) {
        const link = document.createElement("a");
        link.href = `data:application/pdf;base64,${response.pdfBase64}`;
        link.download = `trip-${trip?.name}-report.pdf`;
        link.click();
        toast({
          title: "PDF Downloaded",
          description: "Your trip report has been downloaded successfully.",
        });
      }
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Unable to generate PDF. Please try again.",
        variant: "destructive",
      });
    },
  });

  const downloadExpensesPDFMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/trips/${tripId}/export-expenses-pdf`, {});
    },
    onSuccess: (response: any) => {
      if (response.pdfBase64) {
        const link = document.createElement("a");
        link.href = `data:application/pdf;base64,${response.pdfBase64}`;
        link.download = `expenses-${trip?.name}-report.pdf`;
        link.click();
        toast({
          title: "Expense Report Downloaded",
          description: "Your expense report has been downloaded successfully.",
        });
      }
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Unable to generate expense report. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (tripLoading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-7xl mx-auto px-4">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-lg text-muted-foreground">Trip not found</p>
          <Button
            variant="outline"
            onClick={() => setLocation("/dashboard")}
            className="mt-4"
          >
            Go to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  const totalExpenses = expenses?.reduce((sum, e) => sum + parseFloat(e.amount), 0) || 0;
  const budgetRemaining = parseFloat(trip.budget) - totalExpenses;
  const memberCount = members?.length || 0;

  return (
    <div className="min-h-screen bg-background">
      <div
        className="h-64 bg-gradient-to-br from-primary/20 to-primary/5 relative"
        style={{
          backgroundImage: trip.imageUrl ? `url(${trip.imageUrl})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {trip.imageUrl && <div className="absolute inset-0 bg-black/30" />}
        <div className="max-w-7xl mx-auto px-4 h-full flex flex-col justify-end pb-8 relative z-10">
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            className="mb-4 w-fit text-white hover:bg-white/20"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-white mb-2">
            {trip.name}
          </h1>
          <div className="flex flex-wrap gap-4 text-white/90">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>{trip.destination}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>
                {format(new Date(trip.startDate), "MMM d")} - {format(new Date(trip.endDate), "MMM d, yyyy")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>{memberCount} {memberCount === 1 ? "Member" : "Members"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-12 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Budget</p>
                  <p className="text-2xl font-bold">${parseFloat(trip.budget).toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
                  <p className="text-2xl font-bold text-destructive">${totalExpenses.toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-destructive" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Remaining</p>
                  <p className={`text-2xl font-bold ${budgetRemaining < 0 ? "text-destructive" : "text-green-600"}`}>
                    ${Math.abs(budgetRemaining).toFixed(2)}
                  </p>
                </div>
                <DollarSign className={`h-8 w-8 ${budgetRemaining < 0 ? "text-destructive" : "text-green-600"}`} />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col gap-4 mb-6">
            <TabsList>
              <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
              <TabsTrigger value="expenses" data-testid="tab-expenses">Expenses</TabsTrigger>
              <TabsTrigger value="itinerary" data-testid="tab-itinerary">Itinerary</TabsTrigger>
              <TabsTrigger value="budget" data-testid="tab-budget">Budget Split</TabsTrigger>
              <TabsTrigger value="map" data-testid="tab-map">Map</TabsTrigger>
              <TabsTrigger value="members" data-testid="tab-members">Members</TabsTrigger>
              <TabsTrigger value="ai" data-testid="tab-ai">
                <Sparkles className="h-4 w-4 mr-2" />
                AI
              </TabsTrigger>
            </TabsList>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => downloadPDFMutation.mutate()}
                disabled={downloadPDFMutation.isPending}
                data-testid="button-export-pdf"
              >
                <Download className="h-4 w-4 mr-2" />
                {downloadPDFMutation.isPending ? "Generating..." : "Export Itinerary PDF"}
              </Button>
              <Button
                variant="outline"
                onClick={() => downloadExpensesPDFMutation.mutate()}
                disabled={downloadExpensesPDFMutation.isPending}
              >
                <Download className="h-4 w-4 mr-2" />
                {downloadExpensesPDFMutation.isPending ? "Generating..." : "Export Expenses PDF"}
              </Button>
            </div>
          </div>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Trip Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {trip.description && (
                  <div>
                    <p className="text-sm font-medium mb-1">Description</p>
                    <p className="text-muted-foreground">{trip.description}</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium mb-1">Start Date</p>
                    <p className="text-muted-foreground">{format(new Date(trip.startDate), "PPP")}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">End Date</p>
                    <p className="text-muted-foreground">{format(new Date(trip.endDate), "PPP")}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Budget Progress</p>
                  <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        totalExpenses > parseFloat(trip.budget) ? "bg-destructive" : "bg-primary"
                      }`}
                      style={{ width: `${Math.min((totalExpenses / parseFloat(trip.budget)) * 100, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>${totalExpenses.toFixed(0)} spent</span>
                    <span>{((totalExpenses / parseFloat(trip.budget)) * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                  {expenses && expenses.length > 0 ? (
                    <div className="space-y-3">
                      {expenses.slice(0, 5).map((expense) => (
                        <div key={expense.id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{expense.description}</p>
                            <p className="text-sm text-muted-foreground capitalize">{expense.category}</p>
                          </div>
                          <Badge variant="secondary">${parseFloat(expense.amount).toFixed(2)}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No expenses yet</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Locations</CardTitle>
                </CardHeader>
                <CardContent>
                  {locations && locations.length > 0 ? (
                    <div className="space-y-3">
                      {locations.slice(0, 5).map((location) => (
                        <div key={location.id} className="flex items-center gap-3">
                          <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                          <div className="flex-1">
                            <p className="font-medium">{location.name}</p>
                            <p className="text-sm text-muted-foreground capitalize">{location.type}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No locations added</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="expenses">
            <ExpenseList tripId={tripId!} expenses={expenses || []} members={members || []} />
          </TabsContent>

          <TabsContent value="itinerary">
            <StopsManager tripId={tripId!} />
          </TabsContent>

          <TabsContent value="budget">
            <BudgetSplitManager tripId={tripId!} trip={trip} />
          </TabsContent>

          <TabsContent value="map">
            <TripMap tripId={tripId!} locations={locations || []} />
          </TabsContent>

          <TabsContent value="members">
            <MembersList tripId={tripId!} members={members || []} />
          </TabsContent>

          <TabsContent value="ai">
            <AIRecommendations tripId={tripId!} trip={trip} />
          </TabsContent>
        </Tabs>
      </div>

      <AddExpenseDialog tripId={tripId!} members={members || []} />
      <AddMemberDialog tripId={tripId!} />
    </div>
  );
}
