import { useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Building2, Users, UserCheck, User, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password || !role) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields and select a role.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password, role);
      
      // Redirect based on role
      switch (role) {
        case 'manager':
          setLocation('/manager');
          break;
        case 'hr':
          setLocation('/hr');
          break;
        case 'worker':
          setLocation('/worker');
          break;
        default:
          setLocation('/');
      }
      
      toast({
        title: "Welcome back!",
        description: "You have been successfully logged in.",
      });
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const roleOptions = [
    {
      value: 'manager',
      icon: Users,
      title: 'Manager',
      description: 'Team oversight & resource planning',
      color: 'text-primary-500'
    },
    {
      value: 'hr',
      icon: UserCheck,
      title: 'HR Professional',
      description: 'Employee management & compliance',
      color: 'text-secondary-500'
    },
    {
      value: 'worker',
      icon: User,
      title: 'Employee',
      description: 'Personal schedule & WFH requests',
      color: 'text-accent-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-primary-500 rounded-xl flex items-center justify-center mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">HybridWork Pro</h1>
          <p className="text-neutral-600">Enterprise Work Planning Platform</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              {/* Role Selection */}
              <div>
                <Label className="text-sm font-medium text-neutral-700 mb-3 block">Select Your Role</Label>
                <div className="grid grid-cols-1 gap-3">
                  {roleOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <label key={option.value} className="relative flex items-center p-4 border border-neutral-200 rounded-xl cursor-pointer hover:border-primary-300 transition-colors">
                        <input 
                          type="radio" 
                          name="role" 
                          value={option.value}
                          checked={role === option.value}
                          onChange={(e) => setRole(e.target.value)}
                          className="sr-only peer" 
                        />
                        <div className="w-5 h-5 border-2 border-neutral-300 rounded-full peer-checked:border-primary-500 peer-checked:bg-primary-500 flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full opacity-0 peer-checked:opacity-100"></div>
                        </div>
                        <div className="ml-3 flex items-center">
                          <Icon className={`w-5 h-5 ${option.color} mr-3`} />
                          <div>
                            <div className="font-medium text-neutral-900">{option.title}</div>
                            <div className="text-sm text-neutral-500">{option.description}</div>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Demo Credentials */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                <p className="font-medium text-blue-900 mb-1">Demo Credentials:</p>
                <p className="text-blue-700">Manager: manager@company.com / password123</p>
                <p className="text-blue-700">HR: hr@company.com / password123</p>
                <p className="text-blue-700">Worker: worker@company.com / password123</p>
              </div>

              {/* Email Input */}
              <div>
                <Label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
                  Email Address
                </Label>
                <Input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your work email"
                  className="w-full"
                  required
                />
              </div>

              {/* Password Input */}
              <div>
                <Label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-2">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-primary-500 border-neutral-300 rounded focus:ring-primary-500" />
                  <span className="ml-2 text-sm text-neutral-600">Remember me</span>
                </label>
                <a href="#" className="text-sm text-primary-500 hover:text-primary-600">Forgot password?</a>
              </div>

              {/* Login Button */}
              <Button 
                type="submit" 
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
            </div>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center text-sm text-neutral-500">
            Need help? <a href="#" className="text-primary-500 hover:text-primary-600">Contact IT Support</a>
          </div>
        </div>
      </div>
    </div>
  );
}
