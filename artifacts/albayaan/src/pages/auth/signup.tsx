import { useState } from "react";
import { useLocation, Link } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { motion } from "framer-motion";
import { BookOpen, UserPlus, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useCreateStudent } from "@workspace/api-client-react";

const signupSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

export default function Signup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createStudent = useCreateStudent();

  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  function onSubmit(values: z.infer<typeof signupSchema>) {
    createStudent.mutate({
      data: {
        name: values.name,
        email: values.email,
        language: "english", // Default, will change in onboarding
        plan: "free"
      }
    }, {
      onSuccess: (data) => {
        // Store user and proceed to onboarding
        localStorage.setItem("albayaan_user", JSON.stringify(data));
        
        toast({
          title: "Account created!",
          description: "Welcome to Albayaan Online.",
        });
        
        setLocation("/onboarding/language");
      },
      onError: () => {
        // Fallback for simulation if API fails
        const mockUser = {
          id: Date.now(),
          name: values.name,
          email: values.email,
          language: "english",
          plan: "free",
          xp: 0,
          streak: 0
        };
        localStorage.setItem("albayaan_user", JSON.stringify(mockUser));
        setLocation("/onboarding/language");
      }
    });
  }

  return (
    <div className="min-h-screen w-full flex bg-background relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[100px]" />
      </div>

      {/* Decorative side panel */}
      <div className="hidden lg:block lg:flex-1 relative order-2">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background z-10" />
        <img 
          src="/images/hero-bg.png" 
          alt="Space background" 
          className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-screen scale-x-[-1]"
        />
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <div className="text-center max-w-lg px-8">
            <h3 className="text-4xl font-bold text-foreground mb-4">Empower your future.</h3>
            <p className="text-xl text-muted-foreground">Join thousands of students across the diaspora mastering new skills with AI.</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 z-10 order-1">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-8"
        >
          <div className="text-center">
            <Link href="/" className="inline-flex items-center gap-2 mb-6">
              <BookOpen className="h-10 w-10 text-primary" />
              <span className="text-3xl font-bold text-gradient">Albayaan</span>
            </Link>
            <h2 className="text-3xl font-bold text-foreground">Create your account</h2>
            <p className="mt-2 text-muted-foreground">Start your learning journey today</p>
          </div>

          <div className="glass-card p-8 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80">Full Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ahmed Hassan" 
                          {...field} 
                          className="bg-background/50 border-[rgba(212,175,55,0.2)] focus-visible:ring-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80">Email Address</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="ahmed@example.com" 
                          {...field} 
                          className="bg-background/50 border-[rgba(212,175,55,0.2)] focus-visible:ring-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80">Password</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="••••••••" 
                          {...field} 
                          className="bg-background/50 border-[rgba(212,175,55,0.2)] focus-visible:ring-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium h-12"
                  disabled={createStudent.isPending}
                >
                  {createStudent.isPending ? (
                    <span className="flex items-center gap-2">Creating account...</span>
                  ) : (
                    <span className="flex items-center gap-2">Create Account <UserPlus className="h-4 w-4" /></span>
                  )}
                </Button>
              </form>
            </Form>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-primary hover:underline font-medium inline-flex items-center gap-1">
              Sign in <ArrowRight className="h-3 w-3" />
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
