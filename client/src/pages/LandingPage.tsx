import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, DollarSign, Sparkles, Users, Calendar, MessageSquare } from "lucide-react";
// import heroImage from "@assets/generated_images/Tropical_beach_sunset_hero_image_36cb5376.png";

export default function LandingPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen">
      <section
        className="relative h-[85vh] md:h-[85vh] flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent" />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6">
            Plan. Split. Explore.
          </h1>
          <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            AI-powered trip planning with seamless expense splitting. Collaborate with friends,
            discover amazing destinations, and manage budgets effortlessly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="text-lg px-8 py-6 bg-primary/90 backdrop-blur-sm hover:bg-primary"
              onClick={() => setLocation("/register")}
              data-testid="button-get-started"
            >
              Get Started Free
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 py-6 bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20"
              onClick={() => setLocation("/login")}
              data-testid="button-login-hero"
            >
              Sign In
            </Button>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need for Perfect Trips</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From planning to expense tracking, we've got you covered with powerful AI-driven features
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover-elevate transition-all">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">AI Recommendations</h3>
                <p className="text-muted-foreground">
                  Get personalized itinerary suggestions based on your preferences, budget, and travel dates
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate transition-all">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Smart Expense Splitting</h3>
                <p className="text-muted-foreground">
                  Automatically split costs among group members with detailed breakdowns and payment tracking
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate transition-all">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Interactive Maps</h3>
                <p className="text-muted-foreground">
                  Plan your route with OpenStreetMap integration and custom location markers
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate transition-all">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Collaborative Planning</h3>
                <p className="text-muted-foreground">
                  Invite friends and family to co-plan trips with real-time updates and shared access
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate transition-all">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Itinerary Management</h3>
                <p className="text-muted-foreground">
                  Create detailed schedules with activities, restaurants, and attractions organized by day
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate transition-all">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <MessageSquare className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">AI Travel Assistant</h3>
                <p className="text-muted-foreground">
                  24/7 chatbot assistance for travel queries, recommendations, and trip planning help
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-card">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Start Your Next Adventure?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of travelers who plan smarter and split expenses effortlessly
          </p>
          <Button
            size="lg"
            className="text-lg px-8 py-6"
            onClick={() => setLocation("/register")}
            data-testid="button-cta-bottom"
          >
            Create Your First Trip
          </Button>
        </div>
      </section>
    </div>
  );
}
