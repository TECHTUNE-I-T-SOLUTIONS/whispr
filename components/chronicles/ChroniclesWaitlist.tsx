"use client";

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2, AlertCircle, Upload, X, Check, Sparkles, PartyPopper, Bookmark, Calendar, Key, User, Heart, Sliders, Award, Zap, Globe, Lock, Instagram } from 'lucide-react';
import { XIcon } from '@/components/icons/XIcon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const L = 'block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2';
const E = 'flex gap-2.5 p-3.5 rounded-xl border border-destructive/30 bg-destructive/10 text-sm text-destructive';
const ON = 'border-primary bg-primary/10 text-primary';
const OFF = 'border-border bg-background text-muted-foreground hover:bg-accent/60';

const categories = ['Fiction', 'Poetry', 'Technology', 'Lifestyle', 'Personal', 'Business', 'Education', 'Travel', 'Food', 'Health', 'Art & Design', 'Music'];
const benefits = [
  { icon: Award, title: 'Exclusive Verified Creator Badge', desc: 'Auto-verified premium red launch badge on all initial posts.' },
  { icon: Zap, title: 'Priority Pen Name Reservation', desc: 'Claim your absolute unique identity before public launch.' },
  { icon: Globe, title: 'First Wave Beta Access', desc: 'Be first to create poems, blogs, and multi-chapter stories.' },
];
const steps = [
  { num: 1, title: 'Auth Access', desc: 'Choose your primary launch key credentials.', icon: Key },
  { num: 2, title: 'Identity', desc: 'Secure your customized pen name.', icon: User },
  { num: 3, title: 'Creative Preferences', desc: 'Select your genre directions.', icon: Heart },
  { num: 4, title: 'Review & Security', desc: 'Finalize notifications.', icon: Sliders },
];

export default function ChroniclesWaitlist() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => { setHasMounted(true); }, []);
  const { theme } = useTheme();
  const logoSrc = hasMounted ? (theme === 'dark' ? '/lightlogo.png' : '/darklogo.png') : '/darklogo.png';

  const [formData, setFormData] = useState({
    email: '', password: '', penName: '', displayName: '', bio: '',
    contentType: 'both', preferredCategories: [] as string[], profileVisibility: 'public',
    pushNotifications: true, emailDigest: true, emailOnEngagement: true,
    socialLinks: { twitter: '', instagram: '', website: 'https://whisprwords.com' },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };
  const handleCategoryToggle = (category: string) => {
    setFormData((prev) => ({
      ...prev,
      preferredCategories: prev.preferredCategories.includes(category)
        ? prev.preferredCategories.filter((c) => c !== category)
        : [...prev.preferredCategories, category],
    }));
  };
  const handleSocialChange = (platform: string, value: string) => {
    setFormData((prev) => ({ ...prev, socialLinks: { ...prev.socialLinks, [platform]: value } }));
  };
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { setError('Image must be less than 5MB'); return; }
      setProfileImage(file);
      const reader = new FileReader();
      reader.onload = (e) => { setProfileImagePreview(e.target?.result as string); };
      reader.readAsDataURL(file);
    }
  };
  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!formData.email || !formData.password) { setError('Please fill in all fields'); return; }
    if (!validateEmail(formData.email)) { setError('Please enter a valid email address'); return; }
    if (formData.password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setStep(2);
  };
  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!formData.penName || !formData.displayName) { setError('Please fill in all required fields'); return; }
    if (formData.penName.length < 3) { setError('Pen name must be at least 3 characters'); return; }
    if (formData.displayName.length < 2) { setError('Display name must be at least 2 characters'); return; }
    setStep(3);
  };
  const handleStep3 = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (formData.preferredCategories.length === 0) { setError('Please select at least one category'); return; }
    setStep(4);
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      let profileImageBase64: string | null = null;
      if (profileImage) {
        profileImageBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(profileImage);
        });
      }
      const res = await fetch('/api/chronicles/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password, penName: formData.penName, displayName: formData.displayName, bio: formData.bio, profileImage: profileImageBase64, contentType: formData.contentType, preferredCategories: formData.preferredCategories, profileVisibility: formData.profileVisibility, pushNotifications: formData.pushNotifications, emailDigest: formData.emailDigest, emailOnEngagement: formData.emailOnEngagement, socialLinks: formData.socialLinks, isWaitlist: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to register waitlist account');
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <main className="relative min-h-screen bg-background text-foreground flex items-center justify-center p-6 overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-[120px]" />
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} className="relative z-10 max-w-xl w-full bg-card border border-border rounded-[32px] p-8 md:p-12 shadow-2xl text-center">
          <div className="inline-flex p-4 rounded-full bg-primary/10 border border-primary/30 text-primary mb-6">
            <PartyPopper className="h-9 w-9" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Identity Secured!</h1>
          <p className="text-muted-foreground text-sm md:text-base mb-8 max-w-sm mx-auto leading-relaxed">Your unique pen name and creator credentials have been fully reserved. Day-one priority access is now linked to your account.</p>
          <div className="bg-muted/50 rounded-2xl p-6 border border-border space-y-4 mb-8 text-left">
            <div className="flex items-center justify-between pb-3.5 border-b border-border text-xs text-muted-foreground">
              <span className="font-semibold flex items-center gap-1.5 tracking-wider"><Bookmark className="h-4 w-4" /> SECURED CREATOR OUTLINE</span>
              <span className="font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/30 uppercase tracking-widest text-[9px]">Pending Launch</span>
            </div>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div><span className="block text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Pen Name ID</span><span className="font-mono font-bold text-foreground">@{formData.penName}</span></div>
              <div><span className="block text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Display Label</span><span className="font-semibold text-foreground">{formData.displayName}</span></div>
              <div><span className="block text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Content Scope</span><span className="font-semibold text-foreground capitalize">{formData.contentType} creator</span></div>
              <div><span className="block text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Email Reserved</span><span className="font-semibold text-foreground truncate max-w-[150px] block">{formData.email}</span></div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2.5 p-3.5 bg-primary/10 border border-primary/20 rounded-xl text-sm text-foreground">
              <Calendar className="h-4 w-4 shrink-0 text-primary" />
              <span>Launch alerts will be delivered straight to <strong>{formData.email}</strong>.</span>
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <Button asChild variant="outline" className="flex-1"><Link href="/">Back to Home</Link></Button>
            </div>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen bg-background text-foreground flex items-center justify-center py-16 px-4 sm:px-6 md:px-8 relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[140px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[140px]" />
      <div className="relative z-10 mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left: value props */}
        <div className="space-y-8">
          <Link href="/" className="flex items-center gap-3 group">
            <Image src={logoSrc} alt="Whispr logo" width={44} height={44} className="rounded-full object-cover" />
            <span className="font-serif text-2xl font-bold">Whispr</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-primary bg-primary/10 border border-primary/30 rounded-full uppercase tracking-widest">
            <Sparkles className="h-3.5 w-3.5" /> Exclusive Launch Waitlist
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">Reserve Your <span className="text-primary">Whispr Identity</span></h1>
          <p className="text-muted-foreground text-sm md:text-base max-w-lg leading-relaxed">We are opening up the next-generation space for stories, poetry, and blogs. Secure your custom pen name and launch badge today.</p>
          <div className="hidden lg:flex flex-col gap-5 py-2 border-l border-border pl-4">
            {steps.map((s) => (
              <div key={s.num} className={`flex gap-3.5 transition-all duration-300 ${step === s.num ? 'opacity-100 scale-105' : 'opacity-50'}`}>
                <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 border transition-all ${step === s.num ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-card border-border text-muted-foreground'}`}>
                  {step > s.num ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
                </div>
                <div><h4 className="text-sm font-bold text-foreground leading-5">{s.title}</h4><p className="text-xs text-muted-foreground">{s.desc}</p></div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4">
            {benefits.map((b, i) => (
              <div key={i} className="flex gap-4 p-4 rounded-2xl bg-card border border-border hover:border-primary/40 transition-all duration-300">
                <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/30 p-2.5 flex items-center justify-center shrink-0">
                  <b.icon className="h-5 w-5 text-primary" />
                </div>
                <div><h5 className="text-sm font-semibold text-foreground mb-0.5">{b.title}</h5><p className="text-xs text-muted-foreground leading-normal">{b.desc}</p></div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: form card */}
        <div>
          <div className="bg-card border border-border rounded-[32px] p-6 md:p-8 shadow-2xl relative overflow-hidden">
            <div className="flex lg:hidden gap-3 mb-6 items-center justify-center">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className={`h-2.5 rounded-full transition-all duration-300 ${step === s ? 'w-8 bg-primary' : step > s ? 'w-2.5 bg-primary/40' : 'w-2.5 bg-accent'}`} />
              ))}
            </div>

            {step === 1 && (
              <motion.form key="s1" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }} onSubmit={handleStep1} className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-foreground">Let's build your account key</h3>
                  <p className="text-muted-foreground text-sm mt-1">First, configure your email credentials to claim waitlist reservation certificates.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className={L}>Email Address *</label>
                    <Input type="email" name="email" placeholder="you@example.com" value={formData.email} onChange={handleInputChange} required />
                  </div>
                  <div>
                    <label className={L}>Create Password *</label>
                    <Input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleInputChange} required />
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5 mt-2"><Lock className="h-3 w-3" /> Passwords are protected with secure, industry-standard encryption.</span>
                  </div>
                </div>
                {error && <div className={E}><AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /><span>{error}</span></div>}
                <Button type="submit" className="w-full h-12">Next: Configure Pen Name <ArrowRight className="w-4 h-4" /></Button>
                <p className="text-xs text-center text-muted-foreground">Already secured an outline? <Link href="/" className="text-primary font-semibold hover:underline">Go Home</Link></p>
              </motion.form>
            )}

            {step === 2 && (
              <motion.form key="s2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }} onSubmit={handleStep2} className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-foreground">Choose your Pen Identity</h3>
                  <p className="text-muted-foreground text-sm mt-1">This is how you will be searched and read on sitemaps. Claim yours before anyone else does!</p>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={L}>Pen Name *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary text-sm font-extrabold">@</span>
                        <Input type="text" name="penName" placeholder="johndoe" value={formData.penName} onChange={handleInputChange} className="pl-8 h-12" required />
                      </div>
                    </div>
                    <div>
                      <label className={L}>Display Name *</label>
                      <Input type="text" name="displayName" placeholder="John Doe" value={formData.displayName} onChange={handleInputChange} required />
                    </div>
                  </div>
                  <div>
                    <label className={L}>Short Bio</label>
                    <Textarea name="bio" placeholder="Write a brief intro about your writing philosophy..." value={formData.bio} onChange={handleInputChange} className="min-h-20 resize-none font-serif" />
                  </div>
                  <div>
                    <label className={L}>Upload Profile Photo</label>
                    <div className="border border-dashed border-border rounded-xl p-4 bg-muted/30">
                      {profileImagePreview ? (
                        <div className="relative rounded-lg overflow-hidden group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={profileImagePreview} alt="Profile preview" className="w-full h-32 object-cover rounded-lg" />
                          <button type="button" onClick={() => { setProfileImage(null); setProfileImagePreview(''); }} className="absolute top-2 right-2 p-1.5 rounded-full bg-destructive text-white hover:opacity-90 transition-opacity"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      ) : (
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full flex flex-col items-center justify-center py-4 cursor-pointer hover:bg-accent/60 rounded-lg transition-colors">
                          <Upload className="h-6 w-6 text-primary mb-1.5" />
                          <span className="text-xs font-semibold text-foreground">Choose profile picture</span>
                          <span className="text-[9px] text-muted-foreground mt-0.5">PNG or JPG, max 5MB</span>
                        </button>
                      )}
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </div>
                  </div>
                </div>
                {error && <div className={E}><AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /><span>{error}</span></div>}
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
                  <Button type="submit" className="flex-1">Next: Preferences</Button>
                </div>
              </motion.form>
            )}

            {step === 3 && (
              <motion.form key="s3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }} onSubmit={handleStep3} className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-foreground">Fine-tune your writing preferences</h3>
                  <p className="text-muted-foreground text-sm mt-1">This configures your customized beta analytics feed and tags on launch.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className={L}>Primary Content Type *</label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {['blog', 'poem', 'both'].map((t) => (
                        <button key={t} type="button" onClick={() => setFormData((prev) => ({ ...prev, contentType: t }))} className={`p-3 rounded-xl border transition-all capitalize text-xs font-semibold ${formData.contentType === t ? ON : OFF}`}>{t}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className={L}>Favorite Categories * (select at least one)</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {categories.map((c) => (
                        <button key={c} type="button" onClick={() => handleCategoryToggle(c)} className={`p-2.5 rounded-xl border transition-all text-xs font-medium flex items-center justify-center gap-1.5 ${formData.preferredCategories.includes(c) ? ON : OFF}`}>
                          {formData.preferredCategories.includes(c) && <Check className="w-3.5 h-3.5 shrink-0" />}
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className={L}>Default Profile Visibility</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['public', 'private'].map((v) => (
                        <button key={v} type="button" onClick={() => setFormData((prev) => ({ ...prev, profileVisibility: v }))} className={`p-3 rounded-xl border transition-all capitalize text-xs font-semibold ${formData.profileVisibility === v ? ON : OFF}`}>{v}</button>
                      ))}
                    </div>
                  </div>
                </div>
                {error && <div className={E}><AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /><span>{error}</span></div>}
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setStep(2)}>Back</Button>
                  <Button type="submit" className="flex-1">Next: Final Details</Button>
                </div>
              </motion.form>
            )}

            {step === 4 && (
              <motion.form key="s4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }} onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-foreground">Launch Day Notifications</h3>
                  <p className="text-muted-foreground text-sm mt-1">Control how and when you get beta alerts, ad-free access codes, and profile engagement alerts.</p>
                </div>
                <div className="space-y-3 bg-muted/50 p-4 rounded-2xl border border-border">
                  <label className="flex items-center gap-3 cursor-pointer text-sm font-medium select-none text-foreground hover:text-primary transition-colors">
                    <input type="checkbox" name="pushNotifications" checked={formData.pushNotifications} onChange={handleCheckboxChange} className="w-4 h-4 rounded border-input accent-primary" />
                    <span>Launch Day Mobile Push Alerts</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer text-sm font-medium select-none text-foreground hover:text-primary transition-colors">
                    <input type="checkbox" name="emailDigest" checked={formData.emailDigest} onChange={handleCheckboxChange} className="w-4 h-4 rounded border-input accent-primary" />
                    <span>Weekly Beta Outlines Digest</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer text-sm font-medium select-none text-foreground hover:text-primary transition-colors">
                    <input type="checkbox" name="emailOnEngagement" checked={formData.emailOnEngagement} onChange={handleCheckboxChange} className="w-4 h-4 rounded border-input accent-primary" />
                    <span>Notify on VIP partner invites</span>
                  </label>
                </div>
                <div className="space-y-3">
                  <label className={L}>Social Handles (for reservations confirmation)</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="relative">
                      <XIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="text" placeholder="twitter_handle" value={formData.socialLinks.twitter} onChange={(e) => handleSocialChange('twitter', e.target.value)} className="pl-10 h-11" />
                    </div>
                    <div className="relative">
                      <Instagram className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="text" placeholder="instagram_handle" value={formData.socialLinks.instagram} onChange={(e) => handleSocialChange('instagram', e.target.value)} className="pl-10 h-11" />
                    </div>
                  </div>
                </div>
                {error && <div className={E}><AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /><span>{error}</span></div>}
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setStep(3)} disabled={loading}>Back</Button>
                  <Button type="submit" className="flex-1" disabled={loading}>{loading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Securing Outline...</>) : (<>Join Waitlist <ArrowRight className="ml-2 w-4 h-4" /></>)}</Button>
                </div>
              </motion.form>
            )}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-6 leading-relaxed">
            By reserving your pen name, you agree to the Whispr{' '}
            <Link href="/terms" className="text-primary font-semibold hover:underline">Terms of Use</Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-primary font-semibold hover:underline">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
