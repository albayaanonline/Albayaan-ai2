import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Check, GraduationCap, Loader2, Star, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useListPlans } from "@workspace/api-client-react";

export default function Plans() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const { data: plans, isLoading } = useListPlans();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">Albayaan</span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
          </Link>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-foreground mb-4">Choose Your Plan</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-8">
            Flexible plans for every student. Pay monthly or save with an annual subscription.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center bg-muted rounded-lg p-1 gap-1" data-testid="billing-toggle">
            <button
              onClick={() => setBilling("monthly")}
              className={`px-5 py-2 rounded-md text-sm font-medium transition-all ${
                billing === "monthly"
                  ? "bg-white text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="toggle-monthly"
            >
              Monthly
            </button>
            <button
              onClick={() => setBilling("yearly")}
              className={`px-5 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                billing === "yearly"
                  ? "bg-white text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="toggle-yearly"
            >
              Yearly
              <Badge className="bg-accent/20 text-accent-foreground text-xs border-0 px-1.5">Save 20%</Badge>
            </button>
          </div>
        </motion.div>

        {/* Plans */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {(plans ?? []).map((plan, i) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                data-testid={`plan-card-${plan.id}`}
              >
                <Card
                  className={`h-full flex flex-col relative ${
                    plan.isPopular
                      ? "border-primary shadow-lg ring-2 ring-primary/20"
                      : "border hover:shadow-md transition-shadow"
                  }`}
                >
                  {plan.isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <Badge className="bg-primary text-primary-foreground px-3 py-1 flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  {plan.badge && !plan.isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <Badge variant="secondary" className="px-3 py-1">{plan.badge}</Badge>
                    </div>
                  )}
                  <CardHeader className="pb-4 pt-6">
                    <h2 className="text-xl font-bold text-foreground" data-testid={`plan-name-${plan.id}`}>{plan.name}</h2>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                    <div className="mt-4">
                      <span className="text-4xl font-bold text-foreground" data-testid={`plan-price-${plan.id}`}>
                        ${billing === "monthly" ? plan.monthlyPrice : plan.yearlyPrice}
                      </span>
                      <span className="text-muted-foreground ml-1">
                        / {billing === "monthly" ? "month" : "year"}
                      </span>
                      {billing === "yearly" && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Equivalent to ${(plan.yearlyPrice / 12).toFixed(2)}/month
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col flex-1 gap-4">
                    <ul className="space-y-2.5 flex-1">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5 text-sm">
                          <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href={`/pay/${plan.id}?billing=${billing}`}>
                      <Button
                        className="w-full"
                        variant={plan.isPopular ? "default" : "outline"}
                        data-testid={`button-select-plan-${plan.id}`}
                      >
                        Get Started
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* No plans fallback */}
        {!isLoading && plans?.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            No plans available at the moment. Please check back soon.
          </div>
        )}

        <p className="text-center text-sm text-muted-foreground mt-10">
          All plans include 7-day free trial. Cancel anytime. Payments secured by Somali payment networks.
        </p>
      </div>
    </div>
  );
}
