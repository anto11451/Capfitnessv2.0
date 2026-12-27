// /src/components/IntakeForm.tsx
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, Dumbbell } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import Step1Personal from "./intake-steps/Step1Personal";
import Step2Body from "./intake-steps/Step2Body";
import Step3Health from "./intake-steps/Step3Health";
import Step4Goals from "./intake-steps/Step4Goals";
import Step5Nutrition from "./intake-steps/Step5Nutrition";
import ReviewStep from "./intake-steps/ReviewStep";
import SuccessStep from "./intake-steps/SuccessStep";

export interface FormData {
  name: string;
  age: string;
  gender: string;
  phone: string;
  email: string;
  height: string;
  weight: string;
  sleepHours: string;
  sittingHours: string;
  stressLevel: number;
  activityLevel: string;
  medicalConditions: string;
  onMedications: boolean;
  medicationDetails: string;
  pastSurgeries: boolean;
  surgeryDetails: string;
  consultedDoctor: boolean;
  primaryGoal: string;
  shortTermGoal: string;
  longTermGoal: string;
  motivation: string;
  trainingStyle: string;
  daysPerWeek: string;
  equipment: string[];
  eatingPattern: string;
  foodsLove: string[];
  foodsAvoid: string[];
  additionalNotes: string;
  privacyAccepted: boolean;
}

const TOTAL_STEPS = 5;

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxIPA6NY5sx6bYco5LjpjDJ9RspDys-yXESJ851AUAPcnKQBtmihkJiGMGDVaMKOaC8GQ/exec";

const stepTitles = [
  "Personal Details",
  "Body & Lifestyle",
  "Health Information",
  "Goals & Training",
  "Nutrition Preferences",
  "Review Your Information",
];

export default function IntakeForm() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
    height: "",
    weight: "",
    sleepHours: "",
    sittingHours: "",
    stressLevel: 5,
    activityLevel: "",
    medicalConditions: "",
    onMedications: false,
    medicationDetails: "",
    pastSurgeries: false,
    surgeryDetails: "",
    consultedDoctor: false,
    primaryGoal: "",
    shortTermGoal: "",
    longTermGoal: "",
    motivation: "",
    trainingStyle: "",
    daysPerWeek: "",
    equipment: [],
    eatingPattern: "",
    foodsLove: [],
    foodsAvoid: [],
    additionalNotes: "",
    privacyAccepted: false,
  });

  const updateFormData = (data: Partial<FormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const handleNext = () => {
    const missingFields: string[] = [];

    if (currentStep === 1) {
      if (!formData.name) missingFields.push("Name");
      if (!formData.age) missingFields.push("Age");
      if (!formData.gender) missingFields.push("Gender");
      if (!formData.phone) missingFields.push("Phone");
      if (!formData.email) missingFields.push("Email");
    } else if (currentStep === 2) {
      if (!formData.height) missingFields.push("Height");
      if (!formData.weight) missingFields.push("Weight");
      if (!formData.sleepHours) missingFields.push("Sleep Hours");
      if (!formData.sittingHours) missingFields.push("Sitting Hours");
      if (!formData.activityLevel) missingFields.push("Activity Level");
    } else if (currentStep === 3) {
      if (!formData.medicalConditions) missingFields.push("Medical Conditions");
      if (formData.onMedications && !formData.medicationDetails) missingFields.push("Medication Details");
      if (formData.pastSurgeries && !formData.surgeryDetails) missingFields.push("Surgery Details");
    } else if (currentStep === 4) {
      if (!formData.primaryGoal) missingFields.push("Primary Goal");
      if (!formData.shortTermGoal) missingFields.push("Short-term Goal");
      if (!formData.longTermGoal) missingFields.push("Long-term Goal");
      if (!formData.motivation) missingFields.push("Motivation");
      if (!formData.trainingStyle) missingFields.push("Training Style");
      if (!formData.daysPerWeek) missingFields.push("Days Per Week");
      if (formData.trainingStyle === "home" && formData.equipment.length === 0) missingFields.push("Equipment");
    } else if (currentStep === 5) {
      if (!formData.eatingPattern) missingFields.push("Eating Pattern");
      if (!formData.privacyAccepted) missingFields.push("Privacy Agreement");
    }

    if (missingFields.length > 0) {
      toast({
        title: "Mandatory Fields Missing",
        description: `Please fill in the following to proceed: ${missingFields.join(", ")}`,
        variant: "destructive",
      });
      return;
    }

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (currentStep === TOTAL_STEPS) {
      setCurrentStep(6);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1 && currentStep <= 6) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (currentStep === 1) {
      setLocation("/");
    }
  };

  const handleSubmit = async () => {
    // Validate privacy checkbox BEFORE sending any data
    if (!formData.privacyAccepted) {
      alert("Please accept the Privacy Policy and Terms before submitting.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      _secret: "CapSecret2025",
      formId: "Cap-Fitness-Intake",
      Name: formData.name,
      Age: formData.age,
      Gender: formData.gender,
      Phone: formData.phone,
      Email: formData.email,
      KnownMedicalConditions: formData.medicalConditions,
      OnMedications: formData.onMedications ? "Yes" : "No",
      PastSurgeries: formData.pastSurgeries ? "Yes" : "No",
      ConsultedDoctor: formData.consultedDoctor ? "Yes" : "No",
      Height: formData.height,
      Weight: formData.weight,
      SleepHours: formData.sleepHours,
      SittingHours: formData.sittingHours,
      StressLevel: formData.stressLevel,
      ActivityLevel: formData.activityLevel,
      CommitmentLevel: formData.daysPerWeek,
      PrimaryGoal: formData.primaryGoal,
      ShortTermGoal: formData.shortTermGoal,
      LongTermGoal: formData.longTermGoal,
      Motivation: formData.motivation,
      TrainingStyle: formData.trainingStyle,
      DaysPerWeek: formData.daysPerWeek,
      EquipmentList: formData.equipment.join(", "),
      EatingPattern: formData.eatingPattern,
      FoodsYouLove: formData.foodsLove.join(", "),
      FoodsYouAvoid: formData.foodsAvoid.join(", "),
      AdditionalNotes: formData.additionalNotes,
    };

    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setIsSubmitted(true);
    } catch (error) {
      console.error("Google Sheets submit error:", error);
      alert("Error submitting intake. Please try again.");
    }

    setIsSubmitting(false);
  };

  const handleEdit = (step: number) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isSubmitted) {
    return <SuccessStep />;
  }

  const progressValue = currentStep === 6 ? 100 : (currentStep / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen py-8 px-4 md:px-6">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto">
        <motion.div
          className="mb-8 space-y-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center neon-border">
                <Dumbbell className="w-5 h-5 text-primary" />
              </div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
                Cap's <span className="text-primary">FITNESS</span>
              </h1>
            </div>
            <span className="text-sm text-muted-foreground px-3 py-1 rounded-full bg-muted/50">
              {currentStep === 6 ? "Review" : `Step ${currentStep} of ${TOTAL_STEPS}`}
            </span>
          </div>

          <div className="rounded-xl border border-primary/30 bg-card/70 p-4 sm:p-5 space-y-3">
            <p className="font-semibold text-foreground">Start with a free fitness assessment — no account needed.</p>
            <p className="text-sm text-muted-foreground">Answer a few questions about your routine, health, goals and food preferences. I’ll personally review your answers and recommend the coaching option that best fits you.</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <span>✓ No sign-up or password</span>
              <span>✓ No payment now</span>
              <span>✓ Your details stay private</span>
            </div>
            <p className="text-xs text-primary">About 5–7 minutes · You’ll hear back within 24–48 hours.</p>
          </div>

          <div className="relative">
            <Progress value={progressValue} className="h-2 bg-muted/50" data-testid="progress-intake" />
            <div
              className="absolute top-0 left-0 h-2 rounded-full bg-primary neon-glow transition-all duration-500"
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </motion.div>

        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="bg-card/80 backdrop-blur-sm border border-primary/30 neon-border overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />

            <CardHeader className="relative space-y-1 pb-6">
              <CardTitle className="text-xl md:text-2xl font-display">{currentStep === 6 ? "Check your answers" : stepTitles[currentStep - 1]}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {currentStep === 1 && "First, tell me how to contact you with your personal recommendations. This is not account registration."}
                {currentStep === 2 && "A quick snapshot of your current routine helps me suggest something realistic for your lifestyle."}
                {currentStep === 3 && "This helps me understand any health considerations and keep your recommendations appropriate. Write “None” if nothing applies."}
                {currentStep === 4 && "Tell me what you want to achieve and how you prefer to train. There are no wrong answers."}
                {currentStep === 5 && "Share your food preferences so any nutrition guidance can work with your real life."}
                {currentStep === 6 && "Review your details, then send your assessment. I’ll review it and contact you with the next best step."}
              </p>
            </CardHeader>

            <CardContent className="relative space-y-6">
              {currentStep === 1 && <Step1Personal formData={formData} updateFormData={updateFormData} />}
              {currentStep === 2 && <Step2Body formData={formData} updateFormData={updateFormData} />}
              {currentStep === 3 && <Step3Health formData={formData} updateFormData={updateFormData} />}
              {currentStep === 4 && <Step4Goals formData={formData} updateFormData={updateFormData} />}
              {currentStep === 5 && <Step5Nutrition formData={formData} updateFormData={updateFormData} />}
              {currentStep === 6 && <ReviewStep formData={formData} onEdit={handleEdit} />}

              <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-border/30">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="w-full sm:w-auto hover:bg-muted/50 hover:border-primary/50"
                  data-testid="button-back"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                {currentStep < 6 ? (
                  <Button
                    onClick={handleNext}
                    className="w-full sm:flex-1 neon-glow bg-primary hover:bg-primary/90"
                    data-testid="button-next"
                  >
                    Save & Continue
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full sm:flex-1 neon-glow bg-primary hover:bg-primary/90"
                    data-testid="button-submit"
                  >
                    {isSubmitting ? (
                      <motion.div
                        className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      />
                    ) : (
                      "Send my assessment"
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
