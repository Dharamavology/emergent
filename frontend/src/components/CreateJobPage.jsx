import React, { useState, useEffect } from "react";
import { useAuth } from "../App";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { 
  BriefcaseIcon,
  MapPinIcon,
  DollarSignIcon,
  ArrowLeftIcon,
  CheckIcon,
  FileTextIcon
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CreateJobPage = () => {
  const { user, isEmployer } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [jobCategories, setJobCategories] = useState([]);
  const [jobForm, setJobForm] = useState({
    title: "",
    description: "",
    job_category: "",
    hourly_rate: "",
    requirements: "",
    address: {
      street: user?.address?.street || "",
      city: user?.address?.city || "",
      state: user?.address?.state || "",
      zip_code: user?.address?.zip_code || "",
      country: "USA"
    }
  });

  // Redirect non-employers
  useEffect(() => {
    if (!isEmployer) {
      navigate('/dashboard');
      return;
    }
  }, [isEmployer, navigate]);

  // Fetch job categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(`${API}/categories`);
        setJobCategories(response.data.categories);
      } catch (error) {
        console.error("Error fetching categories:", error);
        toast.error("Failed to load job categories");
      }
    };

    fetchCategories();
  }, []);

  const updateJobForm = (field, value) => {
    if (field.includes('address.')) {
      const addressField = field.split('.')[1];
      setJobForm(prev => ({
        ...prev,
        address: { ...prev.address, [addressField]: value }
      }));
    } else {
      setJobForm(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    if (!jobForm.title.trim()) {
      toast.error("Please enter a job title");
      setLoading(false);
      return;
    }

    if (!jobForm.description.trim()) {
      toast.error("Please enter a job description");
      setLoading(false);
      return;
    }

    if (!jobForm.job_category) {
      toast.error("Please select a job category");
      setLoading(false);
      return;
    }

    if (!jobForm.hourly_rate || jobForm.hourly_rate <= 0) {
      toast.error("Please enter a valid hourly rate");
      setLoading(false);
      return;
    }

    if (!jobForm.address.street.trim() || !jobForm.address.city.trim() || !jobForm.address.state.trim()) {
      toast.error("Please fill in the complete address");
      setLoading(false);
      return;
    }

    try {
      const jobData = {
        ...jobForm,
        hourly_rate: parseFloat(jobForm.hourly_rate)
      };

      await axios.post(`${API}/jobs`, jobData);
      toast.success("Job posted successfully!");
      navigate('/jobs');
    } catch (error) {
      console.error("Error creating job:", error);
      const message = error.response?.data?.detail || "Failed to create job";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fillWithMyAddress = () => {
    if (user?.address) {
      setJobForm(prev => ({
        ...prev,
        address: { ...user.address }
      }));
      toast.success("Address filled from your profile");
    }
  };

  if (!isEmployer) {
    return null; // This will be handled by the useEffect redirect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/jobs')}
              data-testid="back-to-jobs-button"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              Back to Jobs
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center space-x-2">
              <BriefcaseIcon className="w-6 h-6 text-blue-600" />
              <h1 className="text-xl font-bold text-gray-900">Post a New Job</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="glass-effect border-0 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              Create Job Posting
            </CardTitle>
            <CardDescription className="text-lg">
              Fill out the details below to post your job and connect with skilled workers
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Job Information */}
              <div className="space-y-6">
                <div className="flex items-center mb-4">
                  <FileTextIcon className="w-6 h-6 text-blue-600 mr-2" />
                  <h3 className="text-xl font-semibold text-gray-900">Job Information</h3>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="job-title" className="text-base font-medium">
                      Job Title <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="job-title"
                      placeholder="e.g. House Cleaning, Plumbing Repair, Web Development"
                      value={jobForm.title}
                      onChange={(e) => updateJobForm('title', e.target.value)}
                      className="text-lg py-3"
                      required
                      data-testid="job-title-input"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="job-category" className="text-base font-medium">
                        Job Category <span className="text-red-500">*</span>
                      </Label>
                      <Select 
                        value={jobForm.job_category}
                        onValueChange={(value) => updateJobForm('job_category', value)}
                      >
                        <SelectTrigger className="py-3" data-testid="job-category-select">
                          <SelectValue placeholder="Select job category" />
                        </SelectTrigger>
                        <SelectContent>
                          {jobCategories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="hourly-rate" className="text-base font-medium">
                        Hourly Rate ($) <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <DollarSignIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                          id="hourly-rate"
                          type="number"
                          placeholder="25.00"
                          min="1"
                          step="0.01"
                          value={jobForm.hourly_rate}
                          onChange={(e) => updateJobForm('hourly_rate', e.target.value)}
                          className="pl-10 py-3 text-lg"
                          required
                          data-testid="hourly-rate-input"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="job-description" className="text-base font-medium">
                      Job Description <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="job-description"
                      placeholder="Describe the job in detail. Include what you need done, when, and any specific requirements..."
                      value={jobForm.description}
                      onChange={(e) => updateJobForm('description', e.target.value)}
                      rows={5}
                      className="text-lg"
                      required
                      data-testid="job-description-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="job-requirements" className="text-base font-medium">
                      Requirements & Skills (Optional)
                    </Label>
                    <Textarea
                      id="job-requirements"
                      placeholder="List any specific skills, experience, or equipment needed for this job..."
                      value={jobForm.requirements}
                      onChange={(e) => updateJobForm('requirements', e.target.value)}
                      rows={3}
                      className="text-lg"
                      data-testid="job-requirements-input"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Location Information */}
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <MapPinIcon className="w-6 h-6 text-blue-600 mr-2" />
                    <h3 className="text-xl font-semibold text-gray-900">Job Location</h3>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={fillWithMyAddress}
                    data-testid="use-my-address-button"
                  >
                    <CheckIcon className="w-4 h-4 mr-2" />
                    Use My Address
                  </Button>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="street-address" className="text-base font-medium">
                      Street Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="street-address"
                      placeholder="123 Main Street"
                      value={jobForm.address.street}
                      onChange={(e) => updateJobForm('address.street', e.target.value)}
                      className="py-3"
                      required
                      data-testid="street-address-input"
                    />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city" className="text-base font-medium">
                        City <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="city"
                        placeholder="City"
                        value={jobForm.address.city}
                        onChange={(e) => updateJobForm('address.city', e.target.value)}
                        required
                        data-testid="city-input"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="state" className="text-base font-medium">
                        State <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="state"
                        placeholder="State"
                        value={jobForm.address.state}
                        onChange={(e) => updateJobForm('address.state', e.target.value)}
                        required
                        data-testid="state-input"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="zip-code" className="text-base font-medium">
                        ZIP Code <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="zip-code"
                        placeholder="12345"
                        value={jobForm.address.zip_code}
                        onChange={(e) => updateJobForm('address.zip_code', e.target.value)}
                        required
                        data-testid="zip-code-input"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Submit */}
              <div className="flex justify-end space-x-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => navigate('/jobs')}
                  disabled={loading}
                  data-testid="cancel-job-button"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="gradient-blue-cyan text-white btn-hover-lift px-8"
                  disabled={loading}
                  data-testid="publish-job-button"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Publishing...
                    </div>
                  ) : (
                    <>
                      <CheckIcon className="w-4 h-4 mr-2" />
                      Publish Job
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreateJobPage;