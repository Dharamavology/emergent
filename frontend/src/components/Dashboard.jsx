import React, { useState, useEffect } from "react";
import { useAuth } from "../App";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  BriefcaseIcon,
  MapPinIcon,
  DollarSignIcon,
  LogOutIcon,
  PlusIcon,
  EyeIcon,
  SettingsIcon,
  UserIcon,
  PhoneIcon,
  MailIcon
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const { user, logout, isWorker, isEmployer } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch available jobs for workers or my posted jobs for employers
      const jobsResponse = await axios.get(`${API}/jobs`);
      setJobs(jobsResponse.data);

      // If employer, also fetch their posted jobs
      if (isEmployer) {
        const myJobsResponse = await axios.get(`${API}/jobs/my`);
        setMyJobs(myJobsResponse.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDistance = (distance) => {
    if (!distance) return "N/A";
    return distance < 1 
      ? `${(distance * 1000).toFixed(0)}m` 
      : `${distance.toFixed(1)}km`;
  };

  const formatAddress = (address) => {
    return `${address.city}, ${address.state}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <BriefcaseIcon className="w-8 h-8 text-blue-600" />
                <h1 className="text-2xl font-bold text-gray-900">WorkLink</h1>
              </div>
              <Badge variant="secondary" className="px-3 py-1">
                {user?.user_type === 'worker' ? 'Worker' : 'Employer'}
              </Badge>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                onClick={() => navigate('/jobs')}
                data-testid="browse-jobs-button"
              >
                <EyeIcon className="w-4 h-4 mr-2" />
                {isWorker ? 'Browse Jobs' : 'View All Jobs'}
              </Button>
              
              {isEmployer && (
                <Button 
                  onClick={() => navigate('/create-job')}
                  className="gradient-blue-cyan text-white btn-hover-lift"
                  data-testid="create-job-button"
                >
                  <PlusIcon className="w-4 h-4 mr-2" />
                  Post Job
                </Button>
              )}
              
              <Button 
                variant="ghost" 
                onClick={logout}
                data-testid="logout-button"
              >
                <LogOutIcon className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8 animate-fade-in-up">
          <Card className="glass-effect border-0 shadow-lg">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
                <Avatar className="h-16 w-16 border-4 border-blue-100">
                  <AvatarFallback className="bg-blue-100 text-blue-700 text-lg font-semibold">
                    {getInitials(user?.full_name || 'User')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    Welcome back, {user?.full_name}!
                  </h2>
                  <p className="text-gray-600 text-lg mb-4">
                    {isWorker 
                      ? `Find local ${user?.job_category?.toLowerCase()} opportunities near you` 
                      : `Manage your job postings and find skilled workers`
                    }
                  </p>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <BriefcaseIcon className="w-4 h-4 mr-2" />
                      {user?.job_category}
                    </div>
                    <div className="flex items-center">
                      <DollarSignIcon className="w-4 h-4 mr-2" />
                      ${user?.hourly_rate}/hour
                    </div>
                    <div className="flex items-center">
                      <MapPinIcon className="w-4 h-4 mr-2" />
                      {formatAddress(user?.address)}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="card-hover">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-gray-600">
                {isWorker ? 'Available Jobs' : 'Active Postings'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {isWorker ? jobs.length : myJobs.length}
              </div>
            </CardContent>
          </Card>
          
          <Card className="card-hover">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-gray-600">
                {isWorker ? 'Nearest Job' : 'Total Applications'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-cyan-600">
                {isWorker 
                  ? (jobs.length > 0 ? formatDistance(jobs[0]?.distance_km) : 'N/A')
                  : myJobs.reduce((sum, job) => sum + job.applications_count, 0)
                }
              </div>
            </CardContent>
          </Card>
          
          <Card className="card-hover">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-gray-600">Profile Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-lg font-semibold text-green-600">Active</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center">
                <UserIcon className="w-5 h-5 mr-2" />
                Profile Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Full Name</Label>
                <p className="text-base font-medium">{user?.full_name}</p>
              </div>
              
              <Separator />
              
              <div>
                <Label className="text-sm font-medium text-gray-500">Email</Label>
                <div className="flex items-center mt-1">
                  <MailIcon className="w-4 h-4 mr-2 text-gray-400" />
                  <p className="text-base">{user?.email}</p>
                </div>
              </div>
              
              {user?.phone && (
                <>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Phone</Label>
                    <div className="flex items-center mt-1">
                      <PhoneIcon className="w-4 h-4 mr-2 text-gray-400" />
                      <p className="text-base">{user.phone}</p>
                    </div>
                  </div>
                </>
              )}
              
              <Separator />
              
              <div>
                <Label className="text-sm font-medium text-gray-500">Address</Label>
                <div className="flex items-center mt-1">
                  <MapPinIcon className="w-4 h-4 mr-2 text-gray-400" />
                  <p className="text-base">{user?.address?.street}, {formatAddress(user?.address)}</p>
                </div>
              </div>
              
              {user?.bio && (
                <>
                  <Separator />
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Bio</Label>
                    <p className="text-base mt-1">{user.bio}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Recent Jobs */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <BriefcaseIcon className="w-5 h-5 mr-2" />
                  {isWorker ? 'Recommended Jobs' : 'Your Recent Job Postings'}
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigate('/jobs')}
                  data-testid="view-all-jobs-button"
                >
                  View All
                </Button>
              </CardTitle>
              <CardDescription>
                {isWorker 
                  ? 'Jobs matched to your category and location' 
                  : 'Manage and track your job postings'
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {(isWorker ? jobs : myJobs).length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <BriefcaseIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium mb-2">
                    {isWorker ? 'No jobs available' : 'No job postings yet'}
                  </p>
                  <p className="text-base">
                    {isWorker 
                      ? 'Check back later for new opportunities in your area' 
                      : 'Create your first job posting to get started'
                    }
                  </p>
                  {isEmployer && (
                    <Button 
                      className="mt-4 gradient-blue-cyan text-white btn-hover-lift"
                      onClick={() => navigate('/create-job')}
                      data-testid="create-first-job-button"
                    >
                      <PlusIcon className="w-4 h-4 mr-2" />
                      Post Your First Job
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {(isWorker ? jobs : myJobs).slice(0, 3).map((job, index) => (
                    <Card key={job.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold text-lg text-gray-900 mb-1">{job.title}</h4>
                            <p className="text-gray-600 text-sm">
                              {isWorker ? `by ${job.employer_name}` : `Posted ${new Date(job.created_at).toLocaleDateString()}`}
                            </p>
                          </div>
                          <Badge variant="secondary">{job.job_category}</Badge>
                        </div>
                        
                        <p className="text-gray-700 mb-3 line-clamp-2">{job.description}</p>
                        
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
                          <div className="flex items-center">
                            <DollarSignIcon className="w-4 h-4 mr-1" />
                            ${job.hourly_rate}/hour
                          </div>
                          <div className="flex items-center">
                            <MapPinIcon className="w-4 h-4 mr-1" />
                            {formatAddress(job.address)}
                            {job.distance_km && ` • ${formatDistance(job.distance_km)} away`}
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <div className="text-xs text-gray-400">
                            {isEmployer && `${job.applications_count} applications`}
                            {isWorker && `Posted ${new Date(job.created_at).toLocaleDateString()}`}
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => navigate('/jobs')}
                            data-testid={`view-job-${index}-button`}
                          >
                            {isWorker ? 'View Details' : 'Manage'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

// Helper component for labels
const Label = ({ children, className = "" }) => (
  <div className={`${className}`}>{children}</div>
);

export default Dashboard;