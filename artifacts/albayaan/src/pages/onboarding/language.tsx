import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Check, Globe, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const languages = [
  { id: "english", name: "English", nativeName: "English", region: "Global" },
  { id: "somali", name: "Somali", nativeName: "Soomaaliga", region: "Horn of Africa" },
  { id: "arabic", name: "Arabic", nativeName: "العربية", region: "MENA" },
  { id: "swahili", name: "Swahili", nativeName: "Kiswahili", region: "East Africa" },
  { id: "french", name: "French", nativeName: "Français", region: "Francophone Africa" },
];

export default function OnboardingLanguage() {
  const [, setLocation] = useLocation();
  const [selectedLanguage, setSelectedLanguage] = useState<string>("english");

  const handleContinue = () => {
    // In a real app, we would update the user's preferences here
    const userStr = localStorage.getItem("albayaan_user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        user.language = selectedLanguage;
        localStorage.setItem("albayaan_user", JSON.stringify(user));
      } catch (e) {
        console.error(e);
      }
    }
    
    setLocation("/onboarding/teacher");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="w-full max-w-3xl mx-auto px-4 py-8 flex-1 flex flex-col">
        <div className="mb-12">
          <Progress value={33} className="h-2 bg-secondary" />
          <div className="flex justify-between text-xs text-muted-foreground mt-2 font-medium">
            <span className="text-primary">Language</span>
            <span>Teacher</span>
            <span>Method</span>
          </div>
        </div>

        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 text-primary"
          >
            <Globe className="w-8 h-8" />
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl font-bold mb-4"
          >
            What is your primary language?
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-muted-foreground text-lg"
          >
            Our AI teachers can fluently speak and adapt to these languages
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto w-full mb-12">
          {languages.map((lang, index) => {
            const isSelected = selectedLanguage === lang.id;
            return (
              <motion.div
                key={lang.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + index * 0.1 }}
                onClick={() => setSelectedLanguage(lang.id)}
                className="cursor-pointer"
              >
                <Card className={`glass-card transition-all duration-300 ${isSelected ? 'border-primary ring-1 ring-primary/50 bg-primary/10' : 'hover:border-primary/50'}`}>
                  <CardContent className="p-6 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-lg">{lang.nativeName}</h3>
                      <p className="text-sm text-muted-foreground">{lang.name} • {lang.region}</p>
                    </div>
                    <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground'}`}>
                      {isSelected && <Check className="w-4 h-4" />}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-auto flex justify-center pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <Button 
              onClick={handleContinue} 
              size="lg" 
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-12 rounded-full text-lg shadow-lg shadow-primary/20"
            >
              Continue <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
