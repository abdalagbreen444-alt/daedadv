import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

interface MathCaptchaProps {
  onVerify: (isValid: boolean) => void;
  isRTL?: boolean;
}

export function MathCaptcha({ onVerify, isRTL = false }: MathCaptchaProps) {
  const { t, i18n } = useTranslation();
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [answer, setAnswer] = useState("");

  const generateProblem = useCallback(() => {
    const n1 = Math.floor(Math.random() * 10) + 1;
    const n2 = Math.floor(Math.random() * 10) + 1;
    setNum1(n1);
    setNum2(n2);
    setAnswer("");
    onVerify(false);
  }, [onVerify]);

  useEffect(() => {
    generateProblem();
  }, []);

  const handleAnswerChange = (value: string) => {
    setAnswer(value);
    const numericAnswer = parseInt(value, 10);
    onVerify(numericAnswer === num1 + num2);
  };

  const captchaLabel = i18n.language === "ar" 
    ? "أثبت أنك لست روبوت" 
    : i18n.language === "he" 
    ? "הוכח שאתה לא רובוט" 
    : "Prove you're not a robot";

  const resultLabel = i18n.language === "ar" 
    ? "النتيجة" 
    : i18n.language === "he" 
    ? "התוצאה" 
    : "Result";

  return (
    <div className="space-y-2">
      <Label>{captchaLabel}</Label>
      <div className="flex items-center gap-2" dir="ltr">
        <div className="bg-muted px-4 py-2 rounded-md font-mono text-lg">
          {num1} + {num2} = ?
        </div>
        <Input
          type="number"
          placeholder={resultLabel}
          value={answer}
          onChange={(e) => handleAnswerChange(e.target.value)}
          className="w-24"
          data-testid="input-captcha"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={generateProblem}
          data-testid="button-refresh-captcha"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
