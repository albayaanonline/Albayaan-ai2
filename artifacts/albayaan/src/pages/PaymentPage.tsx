import { useState, useEffect } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  GraduationCap,
  ArrowLeft,
  Phone,
  CreditCard,
  Loader2,
  Shield,
  ChevronRight,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  useGetPlan,
  getGetPlanQueryKey,
  useCreateStudent,
  useInitiatePayment,
} from "@workspace/api-client-react";
import { getStudentId, setStudentId } from "@/lib/student";

const PAYMENT_METHODS = [
  {
    id: "evc_plus",
    name: "EVC Plus",
    provider: "Hormuud Telecom",
    color: "#e85d04",
    bg: "#fff4ee",
    type: "mobile",
  },
  {
    id: "zaad",
    name: "Zaad Service",
    provider: "Telesom",
    color: "#0077b6",
    bg: "#eaf4fb",
    type: "mobile",
  },
  {
    id: "sahal",
    name: "Sahal",
    provider: "Salaam African Bank",
    color: "#2d6a4f",
    bg: "#edf7f0",
    type: "mobile",
  },
  {
    id: "premier_bank",
    name: "Premier Bank",
    provider: "Mastercard Gateway",
    color: "#1a237e",
    bg: "#eef0fb",
    type: "card",
  },
];

const studentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(9, "Enter a valid phone number"),
});

const mobileSchema = z.object({
  phoneNumber: z.string().min(9, "Enter a valid phone number"),
});

const cardSchema = z.object({
  cardNumber: z.string().min(16, "Enter a valid card number").max(19),
  expiry: z.string().min(5, "Enter expiry as MM/YY"),
  cvv: z.string().min(3, "CVV must be 3-4 digits").max(4),
  cardHolder: z.string().min(2, "Enter card holder name"),
});

export default function PaymentPage() {
  const [, params] = useRoute("/pay/:planId");
  const [, setLocation] = useLocation();
  const planId = params?.planId ?? "";
  const searchParams = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const billing = (searchParams.get("billing") ?? "monthly") as "monthly" | "yearly";

  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [step, setStep] = useState<"student" | "payment">("student");
  const [studentId, setStudentIdState] = useState<string | null>(getStudentId());

  const { data: plan, isLoading: planLoading } = useGetPlan(planId, {
    query: { enabled: !!planId, queryKey: getGetPlanQueryKey(planId) },
  });

  const createStudent = useCreateStudent();
  const initiatePayment = useInitiatePayment();

  const studentForm = useForm<z.infer<typeof studentSchema>>({
    resolver: zodResolver(studentSchema),
    defaultValues: { name: "", email: "", phone: "" },
  });

  const mobileForm = useForm<z.infer<typeof mobileSchema>>({
    resolver: zodResolver(mobileSchema),
    defaultValues: { phoneNumber: "" },
  });

  const cardForm = useForm<z.infer<typeof cardSchema>>({
    resolver: zodResolver(cardSchema),
    defaultValues: { cardNumber: "", expiry: "", cvv: "", cardHolder: "" },
  });

  useEffect(() => {
    if (studentId) setStep("payment");
  }, [studentId]);

  const price = plan ? (billing === "yearly" ? plan.yearlyPrice : plan.monthlyPrice) : 0;
  const selectedMethodObj = PAYMENT_METHODS.find((m) => m.id === selectedMethod);

  async function handleStudentSubmit(values: z.infer<typeof studentSchema>) {
    const result = await createStudent.mutateAsync(
      { data: { name: values.name, email: values.email, phone: values.phone } },
      {
        onSuccess: (student) => {
          setStudentId(student.id);
          setStudentIdState(student.id);
          toast.success("Profile created! Choose your payment method.");
          setStep("payment");
        },
        onError: () => toast.error("Could not create student profile. Please try again."),
      }
    );
    return result;
  }

  async function handlePaymentSubmit() {
    if (!selectedMethod || !studentId || !plan) return;
    const isMobile = selectedMethodObj?.type === "mobile";
    const phoneNumber = isMobile ? mobileForm.getValues("phoneNumber") : undefined;

    initiatePayment.mutate(
      {
        data: {
          studentId,
          planId: plan.id,
          billingCycle: billing,
          paymentMethod: selectedMethod as "evc_plus" | "zaad" | "sahal" | "premier_bank",
          phoneNumber: phoneNumber ?? studentForm.getValues("phone"),
          amount: price,
          currency: plan.currency,
        },
      },
      {
        onSuccess: (response) => {
          toast.success("Payment initiated! Please verify on your phone.");
          setLocation(`/payment/pending/${response.transactionId}`);
        },
        onError: () => toast.error("Failed to initiate payment. Please try again."),
      }
    );
  }

  if (planLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Plan not found.{" "}
        <Link href="/plans" className="text-primary ml-2">View plans</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">Albayaan</span>
          </Link>
          <Link href="/plans">
            <Button variant="ghost" size="sm" data-testid="button-back-plans">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Plans
            </Button>
          </Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-12 grid lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Student Info */}
          <AnimatePresence mode="wait">
            {step === "student" && (
              <motion.div
                key="student-step"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
              >
                <Card>
                  <CardHeader className="pb-2">
                    <h2 className="text-lg font-semibold">Your Information</h2>
                    <p className="text-sm text-muted-foreground">We need a few details to create your student account.</p>
                  </CardHeader>
                  <CardContent>
                    <Form {...studentForm}>
                      <form onSubmit={studentForm.handleSubmit(handleStudentSubmit)} className="space-y-4">
                        <FormField
                          control={studentForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Ahmed Hassan" data-testid="input-name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={studentForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email Address</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="ahmed@example.com" data-testid="input-email" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={studentForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl>
                                <Input placeholder="+252 61 1234567" data-testid="input-phone" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type="submit"
                          className="w-full"
                          disabled={createStudent.isPending}
                          data-testid="button-continue-payment"
                        >
                          {createStudent.isPending ? (
                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating Profile...</>
                          ) : (
                            <>Continue to Payment <ChevronRight className="w-4 h-4 ml-1" /></>
                          )}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {step === "payment" && (
              <motion.div
                key="payment-step"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="space-y-6"
              >
                {/* Payment Method */}
                <Card>
                  <CardHeader className="pb-2">
                    <h2 className="text-lg font-semibold">Select Payment Method</h2>
                    <p className="text-sm text-muted-foreground">Choose how you would like to pay.</p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {PAYMENT_METHODS.map((method) => (
                        <button
                          key={method.id}
                          onClick={() => setSelectedMethod(method.id)}
                          data-testid={`method-${method.id}`}
                          className={`flex items-center gap-3 p-3 rounded-lg border-2 text-left transition-all ${
                            selectedMethod === method.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-muted-foreground/40"
                          }`}
                        >
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
                            style={{ backgroundColor: method.color }}
                          >
                            {method.name.slice(0, 3)}
                          </div>
                          <div>
                            <div className="font-medium text-sm text-foreground">{method.name}</div>
                            <div className="text-xs text-muted-foreground">{method.provider}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Details */}
                {selectedMethod && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card>
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                          {selectedMethodObj?.type === "mobile" ? (
                            <Phone className="w-5 h-5 text-primary" />
                          ) : (
                            <CreditCard className="w-5 h-5 text-primary" />
                          )}
                          <h2 className="text-lg font-semibold">
                            {selectedMethodObj?.type === "mobile" ? "Mobile Money Details" : "Card Details"}
                          </h2>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {selectedMethodObj?.type === "mobile" ? (
                          <Form {...mobileForm}>
                            <div className="space-y-4">
                              <FormField
                                control={mobileForm.control}
                                name="phoneNumber"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>
                                      {selectedMethodObj.name} Phone Number
                                    </FormLabel>
                                    <FormControl>
                                      <Input
                                        placeholder="+252 61 1234567"
                                        data-testid="input-mobile-phone"
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                                A payment request will be sent to your{" "}
                                <strong>{selectedMethodObj.name}</strong> account. Please confirm it within 15 minutes.
                              </p>
                            </div>
                          </Form>
                        ) : (
                          <Form {...cardForm}>
                            <div className="space-y-4">
                              <FormField
                                control={cardForm.control}
                                name="cardHolder"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Card Holder Name</FormLabel>
                                    <FormControl>
                                      <Input placeholder="AHMED HASSAN" data-testid="input-card-holder" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={cardForm.control}
                                name="cardNumber"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Card Number</FormLabel>
                                    <FormControl>
                                      <Input placeholder="5424 0000 0000 0015" data-testid="input-card-number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <div className="grid grid-cols-2 gap-3">
                                <FormField
                                  control={cardForm.control}
                                  name="expiry"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Expiry (MM/YY)</FormLabel>
                                      <FormControl>
                                        <Input placeholder="12/26" data-testid="input-expiry" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={cardForm.control}
                                  name="cvv"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>CVV</FormLabel>
                                      <FormControl>
                                        <Input placeholder="123" type="password" data-testid="input-cvv" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>
                            </div>
                          </Form>
                        )}

                        <Button
                          className="w-full"
                          onClick={handlePaymentSubmit}
                          disabled={!selectedMethod || initiatePayment.isPending}
                          data-testid="button-pay-now"
                        >
                          {initiatePayment.isPending ? (
                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing...</>
                          ) : (
                            <><Lock className="w-4 h-4 mr-2" />Pay ${price} {plan.currency}</>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div>
          <Card className="sticky top-24">
            <CardHeader className="pb-2">
              <h3 className="font-semibold">Order Summary</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="font-semibold text-foreground" data-testid="summary-plan-name">{plan.name}</div>
                <div className="text-sm text-muted-foreground capitalize">{billing} billing</div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${price}</span>
                </div>
                {billing === "yearly" && (
                  <div className="flex justify-between text-green-700">
                    <span>Annual savings</span>
                    <span>- ${((plan.monthlyPrice * 12) - plan.yearlyPrice).toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span data-testid="summary-total">${price} {plan.currency}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Shield className="w-3.5 h-3.5 text-green-600" />
                Secured payment. 7-day money-back guarantee.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
