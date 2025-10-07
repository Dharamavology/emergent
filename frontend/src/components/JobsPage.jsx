import React, { useState, useEffect } from "react";
import { useAuth } from "../App";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { 
  BriefcaseIcon,
  MapPinIcon,
  DollarSignIcon,
  SearchIcon,
  FilterIcon,
  ArrowLeftIcon,
  ClockIcon,
  UsersIcon,
  BuildingIcon
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const JobsPage = () => {
  const { user, isWorker, isEmployer } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("created_at");
  const [jobCategories, setJobCategories] = useState([]);

  useEffect(() => {
    fetchJobs();
    fetchCategories();
  }, []);

  useEffect(() => {
    filterAndSortJobs();
  }, [jobs, searchTerm, selectedCategory, sortBy]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const endpoint = isEmployer ? '/jobs/my' : '/jobs';
      const response = await axios.get(`${API}${endpoint}`);
      setJobs(response.data);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error("Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API}/categories`);
      setJobCategories(response.data.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const filterAndSortJobs = () => {
    let filtered = [...jobs];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.employer_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory && selectedCategory !== "all") {
      filtered = filtered.filter(job => job.job_category === selectedCategory);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'distance':
          return (a.distance_km || Infinity) - (b.distance_km || Infinity);
        case 'hourly_rate':
          return b.hourly_rate - a.hourly_rate;
        case 'created_at':
          return new Date(b.created_at) - new Date(a.created_at);
        default:
          return 0;
      }
    });

    setFilteredJobs(filtered);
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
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
              <Button 
                variant="ghost" 
                onClick={() => navigate('/dashboard')}
                data-testid="back-to-dashboard-button"
              >
                <ArrowLeftIcon className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center space-x-2">
                <BriefcaseIcon className="w-6 h-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900">
                  {isWorker ? 'Available Jobs' : 'My Job Postings'}
                </h1>
              </div>
            </div>
            
            {isEmployer && (
              <Button 
                onClick={() => navigate('/create-job')}
                className="gradient-blue-cyan text-white btn-hover-lift"
                data-testid="create-new-job-button"
              >
                Post New Job
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Filters Section */}
        <Card className="mb-8 glass-effect border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FilterIcon className="w-5 h-5 mr-2" />
              Search & Filter
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search jobs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="search-jobs-input"
                />
              </div>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger data-testid="category-filter-select">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {jobCategories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {isWorker && (
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger data-testid="sort-by-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="distance">Distance</SelectItem>
                    <SelectItem value="hourly_rate">Hourly Rate</SelectItem>
                    <SelectItem value="created_at">Recently Posted</SelectItem>
                  </SelectContent>
                </Select>
              )}

              {isEmployer && (
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger data-testid="sort-by-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="created_at">Recently Posted</SelectItem>
                    <SelectItem value="hourly_rate">Hourly Rate</SelectItem>
                  </SelectContent>
                </Select>
              )}

              <div className="text-sm text-gray-600 flex items-center">
                Showing {filteredJobs.length} of {jobs.length} jobs
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Jobs List */}
        {filteredJobs.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <BriefcaseIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                {jobs.length === 0 
                  ? (isWorker ? 'No jobs available' : 'No job postings yet')
                  : 'No jobs match your search'
                }
              </h3>
              <p className="text-gray-500 mb-6">
                {jobs.length === 0
                  ? (isWorker 
                      ? 'Check back later for new opportunities in your area' 
                      : 'Create your first job posting to get started'
                    )
                  : 'Try adjusting your search criteria'
                }
              </p>
              {isEmployer && jobs.length === 0 && (
                <Button 
                  className="gradient-blue-cyan text-white btn-hover-lift"
                  onClick={() => navigate('/create-job')}
                  data-testid="create-first-job-cta-button"
                >
                  Post Your First Job
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredJobs.map((job, index) => (
              <Card key={job.id} className="card-hover border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className="mb-2">
                      {job.job_category}
                    </Badge>
                    {job.distance_km !== undefined && (
                      <Badge variant="outline" className="text-xs">
                        {formatDistance(job.distance_km)}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-xl text-gray-900 line-clamp-2">
                    {job.title}
                  </CardTitle>
                  {isWorker && (
                    <CardDescription className="flex items-center text-gray-600">
                      <BuildingIcon className="w-4 h-4 mr-1" />
                      {job.employer_name}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-gray-700 line-clamp-3">
                    {job.description}
                  </p>

                  {job.requirements && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-800 mb-1">Requirements:</h4>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {job.requirements}
                      </p>
                    </div>
                  )}

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-green-600">
                        <DollarSignIcon className="w-4 h-4 mr-1" />
                        <span className="font-semibold">${job.hourly_rate}/hour</span>
                      </div>
                      <div className="flex items-center text-gray-500 text-sm">
                        <ClockIcon className="w-4 h-4 mr-1" />
                        {formatDate(job.created_at)}
                      </div>
                    </div>

                    <div className="flex items-center text-gray-600 text-sm">
                      <MapPinIcon className="w-4 h-4 mr-1" />
                      {formatAddress(job.address)}
                    </div>

                    {isEmployer && (
                      <div className="flex items-center text-blue-600 text-sm">
                        <UsersIcon className="w-4 h-4 mr-1" />
                        {job.applications_count} applications
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div className="flex space-x-2">
                    <Button 
                      className="flex-1 gradient-blue-cyan text-white btn-hover-lift"
                      size="sm"
                      data-testid={`action-button-${index}`}
                    >
                      {isWorker ? 'Apply Now' : 'Manage Job'}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      data-testid={`details-button-${index}`}
                    >
                      Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default JobsPage;