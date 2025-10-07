import React, { useState, useEffect } from "react";
import { useAuth } from "../App";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  BriefcaseIcon,
  EyeIcon,
  EyeOffIcon,
  MapPinIcon,
  DollarSignIcon,
  UserIcon,
  MailIcon,
  PhoneIcon
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AuthPage = () => {
  const { login, register } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [jobCategories, setJobCategories] = useState([]);
  
  // Login form state
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  });

  // Registration form state
  const [registerForm, setRegisterForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    full_name: "",
    user_type: "",
    job_category: "",
    hourly_rate: "",
    phone: "",
    bio: "",
    address: {
      street: "",
      city: "",
      state: "",
      zip_code: "",
      country: "USA"
    }
  });

  // Fetch job categories on component mount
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

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(loginForm.email, loginForm.password);
    
    if (!result.success) {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    if (registerForm.password !== registerForm.confirmPassword) {
      toast.error("Passwords do not match");
      setLoading(false);
      return;
    }

    if (registerForm.password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    if (!registerForm.user_type) {
      toast.error("Please select if you are a worker or employer");
      setLoading(false);
      return;
    }

    if (!registerForm.job_category) {
      toast.error("Please select a job category");
      setLoading(false);
      return;
    }

    if (!registerForm.hourly_rate || registerForm.hourly_rate <= 0) {
      toast.error("Please enter a valid hourly rate");
      setLoading(false);
      return;
    }

    // Prepare registration data
    const registrationData = {
      email: registerForm.email,
      password: registerForm.password,
      full_name: registerForm.full_name,
      user_type: registerForm.user_type,
      job_category: registerForm.job_category,
      hourly_rate: parseFloat(registerForm.hourly_rate),
      phone: registerForm.phone,
      bio: registerForm.bio,
      address: registerForm.address
    };

    const result = await register(registrationData);
    
    if (!result.success) {
      setLoading(false);
    }
  };

  const updateLoginForm = (field, value) => {
    setLoginForm(prev => ({ ...prev, [field]: value }));
  };

  const updateRegisterForm = (field, value) => {
    if (field.includes('address.')) {
      const addressField = field.split('.')[1];
      setRegisterForm(prev => ({
        ...prev,
        address: { ...prev.address, [addressField]: value }
      }));
    } else {
      setRegisterForm(prev => ({ ...prev, [field]: value }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl glass-effect shadow-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <BriefcaseIcon className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-gray-900">Welcome to WorkLink</CardTitle>
          <CardDescription className="text-lg text-gray-600">
            Connect with local jobs and talent in your area
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger 
                value="login" 
                className="text-lg py-3"
                data-testid="login-tab"
              >
                Login
              </TabsTrigger>
              <TabsTrigger 
                value="register" 
                className="text-lg py-3"
                data-testid="register-tab"
              >
                Sign Up
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-6">
              <form onSubmit={handleLoginSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="login-email" className="text-base font-medium">Email</Label>
                  <div className="relative">
                    <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="Enter your email"
                      value={loginForm.email}
                      onChange={(e) => updateLoginForm('email', e.target.value)}
                      className="pl-10 py-3 text-lg"
                      required
                      data-testid="login-email-input"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password" className="text-base font-medium">Password</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={loginForm.password}
                      onChange={(e) => updateLoginForm('password', e.target.value)}
                      className="pr-10 py-3 text-lg"
                      required
                      data-testid="login-password-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    >
                      {showPassword ? (
                        <EyeOffIcon className="w-5 h-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full gradient-blue-cyan text-white py-3 text-lg font-medium btn-hover-lift"
                  disabled={loading}
                  data-testid="login-submit-button"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Logging in...
                    </div>
                  ) : (
                    "Login"
                  )}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register" className="space-y-6">
              <form onSubmit={handleRegisterSubmit} className="space-y-6">
                {/* User Type Selection */}
                <div className="space-y-4">
                  <Label className="text-base font-medium">I am a...</Label>
                  <RadioGroup
                    value={registerForm.user_type}
                    onValueChange={(value) => updateRegisterForm('user_type', value)}
                    className="grid grid-cols-2 gap-6"
                  >
                    <div className="relative">
                      <input
                        type="radio"
                        id="worker"
                        name="user_type"
                        value="worker"
                        checked={registerForm.user_type === 'worker'}
                        onChange={(e) => updateRegisterForm('user_type', e.target.value)}
                        className="absolute opacity-0 w-0 h-0"
                      />
                      <label 
                        htmlFor="worker" 
                        className={`flex items-start space-x-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                          registerForm.user_type === 'worker' 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:bg-blue-25'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                          registerForm.user_type === 'worker' 
                            ? 'border-blue-500 bg-blue-500' 
                            : 'border-gray-300'
                        }`}>
                          {registerForm.user_type === 'worker' && (
                            <div className="w-2 h-2 rounded-full bg-white"></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">Worker</div>
                          <div className="text-sm text-gray-600">Looking for jobs</div>
                        </div>
                      </label>
                    </div>
                    <div className="relative">
                      <input
                        type="radio"
                        id="employer"
                        name="user_type"
                        value="employer"
                        checked={registerForm.user_type === 'employer'}
                        onChange={(e) => updateRegisterForm('user_type', e.target.value)}
                        className="absolute opacity-0 w-0 h-0"
                      />
                      <label 
                        htmlFor="employer" 
                        className={`flex items-start space-x-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                          registerForm.user_type === 'employer' 
                            ? 'border-cyan-500 bg-cyan-50' 
                            : 'border-gray-200 hover:bg-cyan-25'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                          registerForm.user_type === 'employer' 
                            ? 'border-cyan-500 bg-cyan-500' 
                            : 'border-gray-300'
                        }`}>
                          {registerForm.user_type === 'employer' && (
                            <div className="w-2 h-2 rounded-full bg-white"></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">Employer</div>
                          <div className="text-sm text-gray-600">Hiring workers</div>
                        </div>
                      </label>
                    </div>
                  </RadioGroup>
                </div>

                <Separator />

                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <UserIcon className="w-5 h-5 mr-2" />
                    Basic Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="full-name">Full Name</Label>
                      <Input
                        id="full-name"
                        placeholder="Enter your full name"
                        value={registerForm.full_name}
                        onChange={(e) => updateRegisterForm('full_name', e.target.value)}
                        required
                        data-testid="register-fullname-input"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          id="phone"
                          placeholder="(555) 123-4567"
                          value={registerForm.phone}
                          onChange={(e) => updateRegisterForm('phone', e.target.value)}
                          className="pl-10"
                          data-testid="register-phone-input"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter your email"
                          value={registerForm.email}
                          onChange={(e) => updateRegisterForm('email', e.target.value)}
                          className="pl-10"
                          required
                          data-testid="register-email-input"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="Create a password"
                        value={registerForm.password}
                        onChange={(e) => updateRegisterForm('password', e.target.value)}
                        required
                        data-testid="register-password-input"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder="Confirm your password"
                      value={registerForm.confirmPassword}
                      onChange={(e) => updateRegisterForm('confirmPassword', e.target.value)}
                      required
                      data-testid="register-confirm-password-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio (Optional)</Label>
                    <Textarea
                      id="bio"
                      placeholder="Tell us about yourself and your experience..."
                      value={registerForm.bio}
                      onChange={(e) => updateRegisterForm('bio', e.target.value)}
                      rows={3}
                      data-testid="register-bio-input"
                    />
                  </div>
                </div>

                <Separator />

                {/* Job Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <BriefcaseIcon className="w-5 h-5 mr-2" />
                    Job Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="job-category">Job Category</Label>
                      <Select 
                        value={registerForm.job_category}
                        onValueChange={(value) => updateRegisterForm('job_category', value)}
                      >
                        <SelectTrigger data-testid="register-job-category-select">
                          <SelectValue placeholder="Select your specialty" />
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
                      <Label htmlFor="hourly-rate">
                        {registerForm.user_type === 'worker' ? 'Desired Hourly Rate' : 'Budget per Hour'}
                      </Label>
                      <div className="relative">
                        <DollarSignIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          id="hourly-rate"
                          type="number"
                          placeholder="25.00"
                          min="1"
                          step="0.01"
                          value={registerForm.hourly_rate}
                          onChange={(e) => updateRegisterForm('hourly_rate', e.target.value)}
                          className="pl-10"
                          required
                          data-testid="register-hourly-rate-input"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Address Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <MapPinIcon className="w-5 h-5 mr-2" />
                    Address Information
                  </h3>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="street">Street Address</Label>
                      <Input
                        id="street"
                        placeholder="123 Main Street"
                        value={registerForm.address.street}
                        onChange={(e) => updateRegisterForm('address.street', e.target.value)}
                        required
                        data-testid="register-street-input"
                      />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          placeholder="City"
                          value={registerForm.address.city}
                          onChange={(e) => updateRegisterForm('address.city', e.target.value)}
                          required
                          data-testid="register-city-input"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="state">State</Label>
                        <Input
                          id="state"
                          placeholder="State"
                          value={registerForm.address.state}
                          onChange={(e) => updateRegisterForm('address.state', e.target.value)}
                          required
                          data-testid="register-state-input"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="zip">ZIP Code</Label>
                        <Input
                          id="zip"
                          placeholder="12345"
                          value={registerForm.address.zip_code}
                          onChange={(e) => updateRegisterForm('address.zip_code', e.target.value)}
                          required
                          data-testid="register-zip-input"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full gradient-blue-cyan text-white py-3 text-lg font-medium btn-hover-lift"
                  disabled={loading}
                  data-testid="register-submit-button"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Creating Account...
                    </div>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthPage;