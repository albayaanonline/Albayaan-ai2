import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Check, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useListPlans } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function Pricing() {
  const { data: plans, isLoading } = useListPlans();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24">
        <div className="absolute top-0 inset-x-0 h-96 bg-primary/5 rounded-b-full blur-[100px] z-0" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-primary/20 text-primary border-primary/30 mb-4 px-3 py-1">Simple Pricing</Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Invest in Your Education</h1>
            <p className="text-lg text-muted-foreground">Choose the plan that fits your learning style. Access the world's most advanced AI teachers anytime, anywhere.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <Card key={i} className="glass-card">
                  <CardHeader><Skeleton className="h-8 w-1/2" /><Skeleton className="h-12 w-3/4 mt-4" /></CardHeader>
                  <CardContent><Skeleton className="h-48 w-full" /></CardContent>
                </Card>
              ))
            ) : plans?.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={plan.isFeatured ? "md:-translate-y-4" : ""}
              >
                <Card className={`glass-card h-full flex flex-col relative overflow-hidden ${plan.isFeatured ? 'border-primary ring-1 ring-primary shadow-xl shadow-primary/10' : 'border-border'}`}>
                  {plan.isFeatured && (
                    <div className="absolute top-0 right-0">
                      <div className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center shadow-md">
                        <Sparkles className="w-3 h-3 mr-1" /> Most Popular
                      </div>
                    </div>
                  )}
                  
                  <CardHeader className="pt-8 pb-4">
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <div className="mt-4 flex items-baseline text-4xl font-bold">
                      ${plan.price}
                      <span className="text-sm font-normal text-muted-foreground ml-1">/{plan.billingPeriod}</span>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="flex-1 pb-8">
                    <ul className="space-y-4">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start">
                          <Check className="h-5 w-5 text-primary shrink-0 mr-3 mt-0.5" />
                          <span className="text-muted-foreground text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  
                  <CardFooter className="pt-0">
                    <Link href="/auth/signup" className="w-full">
                      <Button 
                        className={`w-full h-12 text-md font-medium ${plan.isFeatured ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-secondary text-foreground hover:bg-secondary/80'}`}
                      >
                        {plan.price === 0 ? 'Get Started' : 'Subscribe Now'}
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="mt-24 max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
            <div className="space-y-6">
              {[
                { q: "Can I switch plans later?", a: "Yes, you can upgrade or downgrade your plan at any time. Prorated charges will apply automatically." },
                { q: "Do the AI teachers really feel human?", a: "Absolutely. Our avatars use advanced generative AI to maintain conversational flow, express appropriate emotions, and adapt to your learning pace in real-time." },
                { q: "Is the platform available on mobile?", a: "Yes, Albayaan Online is fully responsive and works beautifully on any smartphone or tablet." },
                { q: "What happens if I run out of session minutes?", a: "You can purchase additional minutes a la carte, or upgrade to a higher tier plan for more included minutes." }
              ].map((faq, i) => (
                <div key={i} className="glass-card p-6 rounded-xl border border-border">
                  <h3 className="font-bold text-lg mb-2">{faq.q}</h3>
                  <p className="text-muted-foreground">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
