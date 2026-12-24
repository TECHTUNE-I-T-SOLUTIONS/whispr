'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, Loader2, BookOpen, Eye, EyeOff, Clock, ChevronRight } from 'lucide-react';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import Image from 'next/image';

interface LaunchSettings {
  launchDate: string | null;
  isLaunched: boolean;
  broadcastMessage: string | null;
}

export default function ChroniclesLogin() {
  const router = useRouter();
  const { theme } = useTheme();
  const [hasMounted, setHasMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [launchSettings, setLaunchSettings] = useState<LaunchSettings | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  useEffect(() => {
    setHasMounted(true);
    fetchLaunchSettings();
  }, []);

  useEffect(() => {
    if (!launchSettings?.launchDate) return;

    const targetDate = new Date(launchSettings.launchDate).getTime();
    const now = Date.now();

    if (now >= targetDate) {
      setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      return;
    }

    const interval = setInterval(() => {
      const currentTime = Date.now();
      const difference = targetDate - currentTime;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        clearInterval(interval);
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [launchSettings?.launchDate]);

  const fetchLaunchSettings = async () => {
    try {
      const response = await fetch('/api/launch/settings');
      if (response.ok) {
        const data = await response.json();
        setLaunchSettings(data);
      }
    } catch (error) {
      console.error('Error fetching launch settings:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const validateForm = () => {
    const errors: string[] = [];
    if (!formData.email || !formData.email.includes('@')) {
      errors.push('Valid email is required');
    }
    if (!formData.password || formData.password.length < 8) {
      errors.push('Password must be at least 8 characters');
    }
    return errors;
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (errors.length > 0) {
      setError(errors.join('; '));
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/chronicles/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Login failed. Please try again.');
        return;
      }

      // Login successful - redirect to dashboard
      router.push('/chronicles/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!hasMounted) {
    return null;
  }

  // If not launched, show countdown overlay instead of login
  if (launchSettings && !launchSettings.isLaunched && launchSettings.launchDate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-800 to-red-900 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4 relative">
        {/* Locked Login Form (blurred/inaccessible) */}
        <div className="w-full max-w-md opacity-20 blur-sm pointer-events-none">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="bg-transparent rounded-full w-12 h-12 flex items-center justify-center">
                <Image
                  src={theme === 'dark' ? '/lightlogo.png' : '/darklogo.png'}
                  alt="Chronicles Logo"
                  width={82}
                  height={82}
                  priority
                  className="object-contain"
                />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                Chronicles
              </h1>
            </div>
            <p className="text-gray-600 dark:text-gray-400">Welcome back, Creator</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-800 p-8">
            <form className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Email Address</label>
                <Input type="email" value={formData.email} disabled className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Password</label>
                <Input type="password" value={formData.password} disabled className="w-full" />
              </div>
              <Button disabled className="w-full bg-gradient-to-r from-red-600 to-pink-600">Login to Chronicles</Button>
            </form>
          </div>
        </div>

        {/* Countdown Overlay */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`absolute inset-0 flex items-center justify-center p-4 z-20 ${
            theme === 'dark'
              ? 'bg-black'
              : 'bg-gradient-to-br from-red-800 via-red-600 to-red-800'
          }`}
        >
          <div className="w-full max-w-2xl relative z-10">
            <div className={`backdrop-blur-lg rounded-3xl shadow-2xl border p-8 md:p-12 ${
              theme === 'dark'
                ? 'bg-slate-900/50 border-slate-700'
                : 'bg-white/10 border-white/20'
            }`}>
              {/* Logo */}
              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="bg-white/20 rounded-full w-16 h-16 flex items-center justify-center">
                    <Image
                      src="/lightlogo.png"
                      alt="Whispr Logo"
                      width={96}
                      height={96}
                      priority
                      className="object-contain"
                    />
                  </div>
                  <h1 className="text-4xl font-bold text-white">Chronicles</h1>
                </div>
                <p className="text-white/80 text-lg">Launching Soon</p>
              </div>

              {/* Countdown Timer */}
              <div className="flex items-center justify-center gap-2 mb-8">
                <Clock className="h-5 w-5 text-white/80" />
                <p className="text-white/90 font-medium">Countdown to Launch</p>
              </div>

              <div className="grid grid-cols-4 gap-3 mb-8">
                {[
                  { value: timeLeft.days, label: 'Days' },
                  { value: timeLeft.hours, label: 'Hours' },
                  { value: timeLeft.minutes, label: 'Mins' },
                  { value: timeLeft.seconds, label: 'Secs' }
                ].map((item) => (
                  <div key={item.label} className="bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center border border-white/20 min-w-[60px]">
                    <p className="text-white font-bold text-2xl md:text-3xl leading-none tabular-nums">
                      {String(item.value).padStart(2, '0')}
                    </p>
                    <p className="text-white/70 text-xs uppercase tracking-wider mt-1">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <div className="text-center space-y-4">
                <Button
                  size="lg"
                  className="w-full bg-white text-primary hover:bg-white/90 group shadow-lg text-lg py-3"
                  asChild
                >
                  <Link href="/chronicles/waitlist">
                    Join the Waitlist
                    <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <p className="text-white/70 text-sm">
                  Secure your spot and get exclusive early access when we launch.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Post-launch: show launch notice if broadcast message exists
  const launchNotice = launchSettings?.isLaunched && launchSettings?.broadcastMessage ? (
    <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <p className="text-sm text-red-700 dark:text-red-300 font-medium">
        {launchSettings.broadcastMessage}
      </p>
    </div>
  ) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Brand */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-transparent rounded-full w-12 h-12 flex items-center justify-center">
              <Image
                src={theme === 'dark' ? '/lightlogo.png' : '/darklogo.png'}
                alt="Chronicles Logo"
                width={82}
                height={82}
                priority
                className="object-contain"
              />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
              Chronicles
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">Welcome back, Creator</p>
        </div>

        {/* Login Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-800 p-8">
          {/* Launch Notice */}
          {launchNotice}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                Email Address
              </label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="creator@example.com"
                disabled={loading}
                className="w-full"
              />
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  disabled={loading}
                  className="w-full pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-medium py-2.5 rounded-lg transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Logging in...
                </>
              ) : (
                'Login to Chronicles'
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
            <span className="text-sm text-gray-500 dark:text-gray-400">New here?</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
          </div>

          {/* Sign Up Link */}
          <Link href="/auth/signup">
            <Button
              type="button"
              variant="outline"
              className="w-full"
            >
              Create New Account
            </Button>
          </Link>

          {/* Additional Links */}
          <div className="mt-6 text-center text-sm">
            <p className="text-gray-600 dark:text-gray-400">
              Need help?{' '}
              <Link href="/" className="text-red-600 dark:text-red-400 hover:underline font-medium">
                Back to Home
              </Link>
            </p>
          </div>
        </div>

        {/* Bottom Info */}
        <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>Chronicles is your creative platform for sharing stories and building community.</p>
        </div>
      </div>
    </div>
  );
}
