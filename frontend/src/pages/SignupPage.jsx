import { SignUp } from '@clerk/clerk-react';
import { GitBranch, CheckCircle2, Zap, Shield, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Lightfall from '@/components/Lightfall';

function SignupPage() {
    return (
        <main className="relative min-h-screen w-full overflow-hidden bg-[#020617] font-sans selection:bg-indigo-500/30">
            {/* Background Layer */}
            <div className="fixed inset-0 z-0">
                <Lightfall
                    colors={['#A6C8FF', '#5227FF', '#FF9FFC']}
                    backgroundColor="#020617"
                    speed={0.3}
                    streakCount={4}
                    glow={2}
                    opacity={0.6}
                />
            </div>

            {/* Content Wrapper */}
            <div className="relative z-20 flex min-h-screen flex-col lg:flex-row">
                
                {/* LEFT SIDE: Branding & Features */}
                <div className="flex w-full flex-col justify-between p-8 md:p-12 lg:w-1/2 lg:p-20">
                    {/* Logo */}
                    <motion.a 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        href="/" 
                        className="flex items-center gap-3"
                    >
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
                            <GitBranch className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">RepoXRay</span>
                    </motion.a>

                    {/* Hero Text */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mt-20 lg:mt-0"
                    >
                        <h1 className="max-w-md text-4xl font-extrabold leading-tight text-white md:text-5xl lg:text-6xl">
                            Master your <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Codebase</span> in seconds.
                        </h1>
                        <p className="mt-6 max-w-sm text-lg text-slate-400">
                            Join 10,000+ developers using AI to visualize repository architecture and find bottlenecks instantly.
                        </p>

                        {/* Feature List */}
                        <ul className="mt-10 space-y-5">
                            {[
                                { icon: <Zap className="text-amber-400" />, txt: "Instant Repository Analysis" },
                                { icon: <Shield className="text-emerald-400" />, txt: "Enterprise-grade Security" },
                                { icon: <CheckCircle2 className="text-indigo-400" />, txt: "Direct GitHub Integration" }
                            ].map((item, i) => (
                                <motion.li 
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 + (i * 0.1) }}
                                    key={i} 
                                    className="flex items-center gap-3 text-slate-200"
                                >
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/5 border border-white/10">
                                        {item.icon}
                                    </span>
                                    <span className="font-medium">{item.txt}</span>
                                </motion.li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Footer-ish Info */}
                    <div className="mt-20 hidden lg:block">
                        <p className="text-sm text-slate-500">
                            © 2024 RepoXRay Inc. • Built for the modern developer.
                        </p>
                    </div>
                </div>

                {/* RIGHT SIDE: Signup Form */}
                <div className="relative flex w-full items-center justify-center p-6 lg:w-1/2 lg:bg-slate-950/20 lg:backdrop-blur-sm">
                    {/* Subtle decorative glow for the form area */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[120px]" />
                    
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                        className="relative z-10 w-full max-w-[460px]"
                    >
                            <SignUp
                                routing="hash"
                                fallbackRedirectUrl="/home"
                                appearance={{
                                    variables: {
                                      colorPrimary: "#7C5CFF",
                                      colorBackground: "rgba(15, 23, 42, 0.65)",
                                      colorInputBackground: "rgba(255,255,255,0.06)",
                                      colorInputText: "#ffffff",
                                      colorText: "#ffffff",
                                      colorTextSecondary: "#9CA3AF",
                                      colorDanger: "#EF4444",
                                      borderRadius: "16px",
                                      fontFamily: "Inter, sans-serif",
                                    },
                                  
                                    elements: {
                                      rootBox: {
                                        width: "100%",
                                      },
                                  
                                      card: {
                                        background: "rgba(15, 23, 42, 0.45)",
                                        backdropFilter: "blur(20px)",
                                        WebkitBackdropFilter: "blur(20px)",
                                        border: "1px solid rgba(255,255,255,0.08)",
                                        boxShadow:
                                          "0 8px 32px rgba(0,0,0,0.45), 0 0 40px rgba(124,92,255,0.15)",
                                        borderRadius: "22px",
                                        padding: "2rem",
                                      },
                                  
                                      headerTitle: {
                                        color: "#fff",
                                        fontSize: "2rem",
                                        fontWeight: "700",
                                      },
                                  
                                      headerSubtitle: {
                                        color: "#94A3B8",
                                      },
                                  
                                      socialButtonsBlockButton: {
                                        background: "rgba(255,255,255,0.05)",
                                        border: "1px solid rgba(255,255,255,0.08)",
                                        color: "#fff",
                                        transition: "all 0.25s ease",
                                      },
                                  
                                      socialButtonsBlockButtonText: {
                                        color: "#fff",
                                      },
                                  
                                      formFieldInput: {
                                        background: "rgba(255,255,255,0.06)",
                                        border: "1px solid rgba(255,255,255,0.08)",
                                        color: "#fff",
                                        borderRadius: "12px",
                                        height: "48px",
                                      },
                                  
                                      formFieldLabel: {
                                        color: "#CBD5E1",
                                        fontWeight: "500",
                                      },
                                  
                                      formButtonPrimary: {
                                        background:
                                          "linear-gradient(135deg, #7C5CFF 0%, #5B7FFF 50%, #00D4FF 100%)",
                                        border: "none",
                                        borderRadius: "12px",
                                        height: "48px",
                                        fontWeight: "600",
                                        transition: "all 0.25s ease",
                                        boxShadow: "0 0 24px rgba(124,92,255,.35)",
                                      },
                                  
                                      footerActionText: {
                                        color: "#94A3B8",
                                      },
                                  
                                      footerActionLink: {
                                        color: "#8B5CF6",
                                        fontWeight: "600",
                                      },
                                  
                                      dividerLine: {
                                        background: "rgba(255,255,255,0.08)",
                                      },
                                  
                                      dividerText: {
                                        color: "#94A3B8",
                                      },
                                  
                                      identityPreviewText: {
                                        color: "#fff",
                                      },
                                  
                                      formResendCodeLink: {
                                        color: "#8B5CF6",
                                      },
                                    },
                                  }}
                            />
                    </motion.div>
                </div>

            </div>
        </main>
    );
}

export default SignupPage;