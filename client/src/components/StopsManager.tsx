import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertLocationSchema, type InsertLocation, type Location } from "@shared/schema";
import { Trash2, Plus, MapPin, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface StopsManagerProps {
  tripId: string;
}

const LOCATION_TYPES = [
  { value: "restaurant", label: "🍽️ Restaurant" },
  { value: "attraction", label: "🎭 Attraction" },
  { value: "accommodation", label: "🏨 Accommodation" },
  { value: "activity", label: "⛹️ Activity" },
];

const TIME_SLOTS = [
  { value: "morning", label: "🌅 Morning (6 AM - 12 PM)" },
  { value: "afternoon", label: "☀️ Afternoon (12 PM - 6 PM)" },
  { value: "evening", label: "🌆 Evening (6 PM - 12 AM)" },
];

export function StopsManager({ tripId }: StopsManagerProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const { data: locations, isLoading } = useQuery<Location[]>({
    queryKey: ["/api/locations", tripId],
    enabled: !!tripId,
  });

  const form = useForm<InsertLocation>({
    resolver: zodResolver(insertLocationSchema),
    defaultValues: {
      tripId,
      name: "",
      type: "attraction",
      latitude: "0",
      longitude: "0",
      notes: "",
    },
  });

  const addLocationMutation = useMutation({
    mutationFn: async (data: InsertLocation) => {
      const response = await apiRequest("POST", "/api/locations", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/locations", tripId] });
      toast({
        title: "Stop added",
        description: "Location added to your itinerary.",
      });
      form.reset({
        tripId,
        name: "",
        type: "attraction",
        latitude: "0",
        longitude: "0",
        notes: "",
      });
      setIsOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add location",
        variant: "destructive",
      });
    },
  });

  const deleteLocationMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/locations/${id}`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/locations", tripId] });
      toast({
        title: "Stop removed",
        description: "Location removed from your itinerary.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove location",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertLocation) => {
    addLocationMutation.mutate({
      ...data,
      latitude: String(data.latitude),
      longitude: String(data.longitude),
    });
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Loading stops...</div>;
  }

  const groupedByType = locations?.reduce((acc, loc) => {
    const type = loc.type;
    if (!acc[type]) acc[type] = [];
    acc[type].push(loc);
    return acc;
  }, {} as Record<string, Location[]>) || {};

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Trip Itinerary & Stops
        </CardTitle>
        <CardDescription>
          Add locations, attractions, and activities to your trip
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {locations && locations.length > 0 ? (
          <div className="space-y-4">
            {Object.entries(groupedByType).map(([type, locs]) => (
              <div key={type}>
                <h3 className="font-semibold text-sm mb-2">
                  {LOCATION_TYPES.find(t => t.value === type)?.label || type}
                </h3>
                <div className="space-y-2">
                  {locs.map((location) => {
                    const timeStr = location.scheduledTime instanceof Date 
                      ? location.scheduledTime.toLocaleTimeString()
                      : String(location.scheduledTime || "");
                    const timeSlot = TIME_SLOTS.find(t => t.value === timeStr);
                    return (
                      <div key={location.id} className="flex items-start justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">{location.name}</p>
                          <p className="text-xs text-muted-foreground">
                            📍 {location.latitude}, {location.longitude}
                          </p>
                          {location.notes && (
                            <p className="text-sm text-muted-foreground mt-1">{location.notes}</p>
                          )}
                          {location.scheduledTime && (
                            <Badge variant="secondary" className="mt-2 flex w-fit gap-1">
                              <Clock className="h-3 w-3" />
                              {timeSlot?.label || timeStr}
                            </Badge>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteLocationMutation.mutate(location.id)}
                          disabled={deleteLocationMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground py-4">No stops added yet. Start building your itinerary!</p>
        )}

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Add Stop / Location
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Stop to Your Trip</DialogTitle>
              <DialogDescription>
                Add a restaurant, attraction, or activity to your itinerary
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Eiffel Tower, Local Restaurant" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LOCATION_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="latitude"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Latitude</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="40.7128"
                            type="number"
                            step="0.0001"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="longitude"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Longitude</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="-74.0060"
                            type="number"
                            step="0.0001"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="scheduledTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Suggested Time Slot (Optional)</FormLabel>
                      <Select 
                        value={field.value instanceof Date ? field.value.toISOString() : (field.value || "")} 
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select time slot" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TIME_SLOTS.map((slot) => (
                            <SelectItem key={slot.value} value={slot.value}>
                              {slot.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Add any notes about this location..."
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          disabled={field.disabled}
                          name={field.name}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={addLocationMutation.isPending}
                >
                  {addLocationMutation.isPending ? "Adding..." : "Add Stop"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}