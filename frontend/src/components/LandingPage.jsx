import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BriefcaseIcon, 
  MapPinIcon, 
  ClockIcon, 
  UsersIcon,
  CheckIcon,
  ArrowRightIcon
} from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <BriefcaseIcon className="w-8 h-8 text-blue-600" />,
      title: "Find Local Jobs",
      description: "Discover job opportunities in your area that match your skills and availability."
    },
    {
      icon: <MapPinIcon className="w-8 h-8 text-cyan-600" />,
      title: "Location-Based Matching",
      description: "Get matched with jobs near you. Save time on commuting and find work close to home."
    },
    {
      icon: <ClockIcon className="w-8 h-8 text-blue-600" />,
      title: "Flexible Scheduling",
      description: "Set your hourly rate and work on your own schedule. Perfect for part-time or full-time work."
    },
    {
      icon: <UsersIcon className="w-8 h-8 text-cyan-600" />,
      title: "Trusted Community",
      description: "Connect with verified employers and skilled workers in your local community."
    }
  ];

  const jobCategories = [
    "Construction & Labor", "Cleaning Services", "Delivery & Transportation", 
    "Home Services & Maintenance", "Food Service & Hospitality", "Administrative Support",
    "Retail & Sales", "Healthcare Support", "Education & Tutoring", "IT & Technical Support"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <BriefcaseIcon className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">WorkLink</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/auth')}
              data-testid="login-button"
            >
              Login
            </Button>
            <Button 
              onClick={() => navigate('/auth')}
              className="gradient-blue-cyan text-white btn-hover-lift"
              data-testid="get-started-button"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="text-center max-w-4xl mx-auto animate-fade-in-up">
          <Badge variant="secondary" className="mb-4 px-3 py-1 text-sm">
            🎯 Connect. Work. Earn.
          </Badge>
          <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Find Local Jobs That 
            <span className="text-transparent bg-clip-text gradient-blue-cyan"> Match Your Skills</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            WorkLink connects skilled workers with local employers. Whether you're looking for flexible work 
            or need to hire talented professionals, we make it easy to find the perfect match in your area.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg"
              onClick={() => navigate('/auth')}
              className="gradient-blue-cyan text-white btn-hover-lift px-8 py-3 text-lg"
              data-testid="find-work-button"
            >
              Find Work Near Me
              <ArrowRightIcon className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => navigate('/auth')}
              className="border-blue-600 text-blue-600 hover:bg-blue-50 btn-hover-lift px-8 py-3 text-lg"
              data-testid="hire-workers-button"
            >
              Hire Local Workers
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-16 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">1000+</div>
            <div className="text-gray-600">Active Workers</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-cyan-600">500+</div>
            <div className="text-gray-600">Local Employers</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">2500+</div>
            <div className="text-gray-600">Jobs Completed</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-cyan-600">4.8★</div>
            <div className="text-gray-600">Average Rating</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose WorkLink?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our platform is designed to make finding work and hiring talent as simple and efficient as possible.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="card-hover border-0 shadow-lg">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 p-3 bg-blue-50 rounded-full w-fit">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl mb-2">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center text-gray-600">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Job Categories Section */}
      <section className="bg-gray-50 py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Popular Job Categories
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              From construction to tech support, find opportunities in the industries you know best.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {jobCategories.map((category, index) => (
              <Badge 
                key={index}
                variant="secondary"
                className="p-3 text-center justify-center hover:bg-blue-100 transition-colors cursor-pointer"
              >
                {category}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Getting started is simple. Follow these steps to begin working or hiring.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* For Workers */}
            <Card className="p-8 border-2 border-blue-100">
              <CardHeader>
                <CardTitle className="text-2xl text-blue-600 mb-4">For Workers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1">1</div>
                  <div>
                    <h4 className="font-semibold mb-1">Create Your Profile</h4>
                    <p className="text-gray-600">Set up your profile with skills, hourly rate, and location.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1">2</div>
                  <div>
                    <h4 className="font-semibold mb-1">Browse Local Jobs</h4>
                    <p className="text-gray-600">Find jobs in your area that match your skills and schedule.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1">3</div>
                  <div>
                    <h4 className="font-semibold mb-1">Start Working</h4>
                    <p className="text-gray-600">Connect with employers and get paid for your work.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* For Employers */}
            <Card className="p-8 border-2 border-cyan-100">
              <CardHeader>
                <CardTitle className="text-2xl text-cyan-600 mb-4">For Employers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-cyan-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1">1</div>
                  <div>
                    <h4 className="font-semibold mb-1">Post a Job</h4>
                    <p className="text-gray-600">Describe your job requirements and set your budget.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-cyan-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1">2</div>
                  <div>
                    <h4 className="font-semibold mb-1">Review Applications</h4>
                    <p className="text-gray-600">Browse profiles of qualified workers in your area.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-cyan-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-1">3</div>
                  <div>
                    <h4 className="font-semibold mb-1">Hire & Manage</h4>
                    <p className="text-gray-600">Select the best worker and manage your projects easily.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="gradient-blue-cyan py-16 lg:py-24 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of workers and employers who are already using WorkLink to connect and grow.
          </p>
          <Button 
            size="lg"
            onClick={() => navigate('/auth')}
            className="bg-white text-blue-600 hover:bg-gray-100 btn-hover-lift px-8 py-3 text-lg font-semibold"
            data-testid="join-worklink-button"
          >
            Join WorkLink Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 lg:mb-0">
              <BriefcaseIcon className="w-8 h-8 text-blue-400" />
              <h3 className="text-2xl font-bold">WorkLink</h3>
            </div>
            <div className="text-center lg:text-right text-gray-400">
              <p>&copy; 2024 WorkLink. Connecting local talent with opportunities.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;