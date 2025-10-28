import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Trip, AIRecommendation } from "@shared/schema";
import { Sparkles, RefreshCw, MapPin, DollarSign, Calendar } from "lucide-react";
import { format } from "date-fns";

interface AIRecommendationsProps {
  tripId: string;
  trip: Trip;
}

export function AIRecommendations({ tripId, trip }: AIRecommendationsProps) {
  const { toast } = useToast();
  const [activeType, setActiveType] = useState<"itinerary" | "budget" | "activities">("itinerary");

  const { data: recommendations, isLoading } = useQuery<AIRecommendation[]>({
    queryKey: ["/api/ai/recommendations", tripId],
  });

  const generateMutation = useMutation({
    mutationFn: async (type: string) => {
      return await apiRequest("POST", "/api/ai/recommendations", {
        tripId,
        type,
        tripData: {
          name: trip.name,
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          budget: trip.budget,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/recommendations", tripId] });
      toast({
        title: "Recommendations generated",
        description: "AI has generated personalized recommendations for your trip.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error generating recommendations",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentRecommendation = recommendations?.find((r) => r.type === activeType);
  const parsedRecommendations = currentRecommendation
    ? JSON.parse(currentRecommendation.recommendations)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-primary" />
          AI-Powered Suggestions
        </h2>
        <Button
          variant="outline"
          onClick={() => generateMutation.mutate(activeType)}
          disabled={generateMutation.isPending}
          data-testid="button-generate-ai"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${generateMutation.isPending ? "animate-spin" : ""}`} />
          {generateMutation.isPending ? "Generating..." : "Generate New"}
        </Button>
      </div>

      <div className="flex gap-2">
        <Button
          variant={activeType === "itinerary" ? "default" : "outline"}
          onClick={() => setActiveType("itinerary")}
          data-testid="button-ai-itinerary"
        >
          <MapPin className="h-4 w-4 mr-2" />
          Itinerary
        </Button>
        <Button
          variant={activeType === "budget" ? "default" : "outline"}
          onClick={() => setActiveType("budget")}
          data-testid="button-ai-budget"
        >
          <DollarSign className="h-4 w-4 mr-2" />
          Budget Tips
        </Button>
        <Button
          variant={activeType === "activities" ? "default" : "outline"}
          onClick={() => setActiveType("activities")}
          data-testid="button-ai-activities"
        >
          <Calendar className="h-4 w-4 mr-2" />
          Activities
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-8 space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      ) : parsedRecommendations ? (
        <Card>
          <CardHeader>
            <CardTitle className="capitalize">{activeType} Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none" data-testid="ai-recommendations-content">
            {activeType === "itinerary" && parsedRecommendations.itinerary && (
              <div className="space-y-4">
                {parsedRecommendations.itinerary.map((day: any, index: number) => (
                  <div key={index} className="border-l-4 border-primary pl-4">
                    <h3 className="font-semibold text-lg mb-2">Day {index + 1}</h3>
                    <ul className="space-y-2">
                      {day.activities.map((activity: string, i: number) => (
                        <li key={i} className="text-sm">{activity}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
            {activeType === "budget" && parsedRecommendations.tips && (
              <div className="space-y-3">
                {parsedRecommendations.tips.map((tip: string, index: number) => (
                  <div key={index} className="flex gap-3 items-start">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-semibold text-primary">{index + 1}</span>
                    </div>
                    <p className="text-sm">{tip}</p>
                  </div>
                ))}
              </div>
            )}
            {activeType === "activities" && parsedRecommendations.suggestions && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {parsedRecommendations.suggestions.map((activity: any, index: number) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">{activity.name}</h4>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                    {activity.estimatedCost && (
                      <p className="text-sm font-semibold text-primary mt-2">
                        Est. ₹{activity.estimatedCost}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="p-12">
          <div className="text-center">
            <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No recommendations yet</h3>
            <p className="text-muted-foreground mb-6">
              Let AI help you plan the perfect trip based on your destination and budget
            </p>
            <Button
              onClick={() => generateMutation.mutate(activeType)}
              disabled={generateMutation.isPending}
              data-testid="button-generate-first-ai"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Recommendations
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
