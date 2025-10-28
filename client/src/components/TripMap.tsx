import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Location as LocationType } from "@shared/schema";
import { MapPin, Search, Plus, Loader } from "lucide-react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface TripMapProps {
  tripId: string;
  locations: LocationType[];
}

export function TripMap({ tripId, locations }: TripMapProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [newLocationName, setNewLocationName] = useState("");
  const [newLocationType, setNewLocationType] = useState<"restaurant" | "attraction" | "accommodation" | "activity">("attraction");
  const [selectedPosition, setSelectedPosition] = useState<[number, number] | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const { toast } = useToast();

  // Get GPS location
  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation.",
        variant: "destructive",
      });
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setSelectedPosition([latitude, longitude]);
        setManualLat(latitude.toFixed(6));
        setManualLng(longitude.toFixed(6));
        setGpsLoading(false);
        toast({
          title: "Location found",
          description: `Latitude: ${latitude.toFixed(4)}, Longitude: ${longitude.toFixed(4)}`,
        });
      },
      (error) => {
        setGpsLoading(false);
        let errorMessage = "Unable to get your location";
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = "Permission denied. Please enable location services.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = "Location information is unavailable.";
        } else if (error.code === error.TIMEOUT) {
          errorMessage = "The request to get user location timed out.";
        }
        toast({
          title: "Geolocation error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    );
  };

  // Handle manual coordinate entry
  const handleApplyManualCoordinates = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);

    if (isNaN(lat) || isNaN(lng)) {
      toast({
        title: "Invalid coordinates",
        description: "Please enter valid latitude and longitude values.",
        variant: "destructive",
      });
      return;
    }

    if (lat < -90 || lat > 90) {
      toast({
        title: "Invalid latitude",
        description: "Latitude must be between -90 and 90.",
        variant: "destructive",
      });
      return;
    }

    if (lng < -180 || lng > 180) {
      toast({
        title: "Invalid longitude",
        description: "Longitude must be between -180 and 180.",
        variant: "destructive",
      });
      return;
    }

    setSelectedPosition([lat, lng]);
    toast({
      title: "Coordinates updated",
      description: `Latitude: ${lat.toFixed(4)}, Longitude: ${lng.toFixed(4)}`,
    });
  };

  const defaultCenter: [number, number] = locations.length > 0
    ? [parseFloat(locations[0].latitude), parseFloat(locations[0].longitude)]
    : [0, 0];

  const addLocationMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/locations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/locations", tripId] });
      toast({
        title: "Location added",
        description: "The location has been added to your itinerary.",
      });
      setNewLocationName("");
      setSelectedPosition(null);
    },
  });

  const handleMapClick = (e: any) => {
    const { lat, lng } = e.latlng;
    setSelectedPosition([lat, lng]);
  };

  const handleAddLocation = () => {
    if (!selectedPosition || !newLocationName) {
      toast({
        title: "Missing information",
        description: "Please select a position on the map and enter a location name.",
        variant: "destructive",
      });
      return;
    }

    addLocationMutation.mutate({
      tripId,
      name: newLocationName,
      type: newLocationType,
      latitude: selectedPosition[0].toString(),
      longitude: selectedPosition[1].toString(),
      scheduledTime: new Date(),
    });
  };

  // Map click handler component
  function MapEvents() {
    useMapEvents({
      click: handleMapClick,
    });
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="h-[600px] relative">
              <MapContainer
                center={defaultCenter}
                zoom={13}
                style={{ height: "100%", width: "100%" }}
              >
                <MapEvents />
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {locations.map((location) => (
                  <Marker
                    key={location.id}
                    position={[parseFloat(location.latitude), parseFloat(location.longitude)]}
                  >
                    <Popup>
                      <div className="p-2">
                        <p className="font-semibold">{location.name}</p>
                        <Badge variant="secondary" className="mt-1 capitalize">
                          {location.type}
                        </Badge>
                        {location.notes && (
                          <p className="text-sm text-muted-foreground mt-2">{location.notes}</p>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                ))}
                {selectedPosition && (
                  <Marker position={selectedPosition}>
                    <Popup>
                      <div className="p-2">
                        <p className="font-semibold">New Location</p>
                        <p className="text-sm text-muted-foreground">Click "Add to Itinerary" to save</p>
                      </div>
                    </Popup>
                  </Marker>
                )}
              </MapContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Add Location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* GPS Section */}
            <div className="border-b pb-4">
              <label className="text-sm font-medium mb-2 block">📍 GPS Location</label>
              <Button
                onClick={handleUseGPS}
                disabled={gpsLoading}
                variant="outline"
                className="w-full"
                data-testid="button-use-gps"
              >
                {gpsLoading ? (
                  <>
                    <Loader className="h-4 w-4 mr-2 animate-spin" />
                    Getting location...
                  </>
                ) : (
                  <>
                    <MapPin className="h-4 w-4 mr-2" />
                    Use My Current Location
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                Click to get your current GPS coordinates
              </p>
            </div>

            {/* Manual Coordinate Entry Section */}
            <div className="border-b pb-4">
              <label className="text-sm font-medium mb-3 block">📝 Manual Coordinates</label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium mb-1 block">Latitude</label>
                  <Input
                    placeholder="e.g., 48.8584"
                    value={manualLat}
                    onChange={(e) => setManualLat(e.target.value)}
                    type="number"
                    step="0.0001"
                    min="-90"
                    max="90"
                    data-testid="input-latitude"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium mb-1 block">Longitude</label>
                  <Input
                    placeholder="e.g., 2.2945"
                    value={manualLng}
                    onChange={(e) => setManualLng(e.target.value)}
                    type="number"
                    step="0.0001"
                    min="-180"
                    max="180"
                    data-testid="input-longitude"
                  />
                </div>
              </div>
              <Button
                onClick={handleApplyManualCoordinates}
                disabled={!manualLat || !manualLng}
                variant="outline"
                className="w-full mt-2"
                size="sm"
                data-testid="button-apply-coordinates"
              >
                Apply Coordinates
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                Enter latitude (-90 to 90) and longitude (-180 to 180)
              </p>
            </div>

            {/* Search Location */}
            <div>
              <label className="text-sm font-medium mb-2 block">Search Location</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search for a place..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-location"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Click on the map to select a location
              </p>
            </div>

            {selectedPosition && (
              <div className="space-y-3 border-t pt-4">
                <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                  <p className="text-xs font-medium text-blue-900 dark:text-blue-100">
                    📍 Selected Position
                  </p>
                  <p className="text-sm text-blue-800 dark:text-blue-200 font-mono">
                    Lat: {selectedPosition[0].toFixed(6)}, Lng: {selectedPosition[1].toFixed(6)}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Location Name</label>
                  <Input
                    placeholder="e.g., Eiffel Tower"
                    value={newLocationName}
                    onChange={(e) => setNewLocationName(e.target.value)}
                    data-testid="input-location-name"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["restaurant", "attraction", "accommodation", "activity"] as const).map((type) => (
                      <Button
                        key={type}
                        variant={newLocationType === type ? "default" : "outline"}
                        size="sm"
                        onClick={() => setNewLocationType(type)}
                        className="capitalize"
                        data-testid={`button-type-${type}`}
                      >
                        {type}
                      </Button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleAddLocation}
                  disabled={addLocationMutation.isPending || !newLocationName}
                  className="w-full"
                  data-testid="button-add-location"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {addLocationMutation.isPending ? "Adding..." : "Add to Itinerary"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Itinerary</CardTitle>
          </CardHeader>
          <CardContent>
            {locations.length === 0 ? (
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                  No locations added yet. Click on the map to add your first location.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {locations.map((location, index) => (
                  <div
                    key={location.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover-elevate"
                    data-testid={`location-item-${location.id}`}
                  >
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-semibold text-primary">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{location.name}</p>
                      <Badge variant="secondary" className="mt-1 capitalize text-xs">
                        {location.type}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
