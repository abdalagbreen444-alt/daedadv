import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/SEO";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { CalendarIcon, CheckCircle, Clock, Loader2, Upload, X, File } from "lucide-react";
import { cn } from "@/lib/utils";
import { insertAppointmentSchema } from "@shared/schema";
import type { AvailableSlot } from "@shared/schema";

const bookingSchema = insertAppointmentSchema.pick({
  fullName: true,
  phone: true,
  email: true,
  serviceType: true,
  preferredDate: true,
  preferredTime: true,
  notes: true,
}).extend({
  fullName: z.string().min(1, "هذا الحقل مطلوب"),
  phone: z.string().min(1, "هذا الحقل مطلوب"),
  serviceType: z.string().min(1, "هذا الحقل مطلوب"),
  preferredDate: z.string().min(1, "هذا الحقل مطلوب"),
  preferredTime: z.string().min(1, "هذا الحقل مطلوب"),
  notes: z.string().min(1, "هذا الحقل مطلوب").min(10, "يرجى شرح مشكلتك بشكل أوضح"),
  email: z.string().email("بريد إلكتروني غير صحيح").optional().or(z.literal("")),
});

type BookingFormData = z.infer<typeof bookingSchema>;

export default function Booking() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; id: string }[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      serviceType: "",
      preferredDate: "",
      preferredTime: "",
      notes: "",
    },
  });

  const selectedDate = form.watch("preferredDate");

  const availableSlotsQuery = useQuery<AvailableSlot[]>({
    queryKey: ["/api/available-slots/active"],
  });

  const availableSlots = availableSlotsQuery.data || [];
  const availableDates = availableSlots.map(slot => slot.date);

  const getTimeSlotsForDate = (date: string) => {
    const slotsForDate = availableSlots.filter(s => s.date === date);
    const allTimeSlots = slotsForDate.flatMap(s => s.timeSlots);
    return Array.from(new Set(allTimeSlots)).sort();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        const urlResponse = await fetch("/api/uploads/request-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: file.name,
            size: file.size,
            contentType: file.type,
          }),
        });
        
        if (!urlResponse.ok) throw new Error("Failed to get upload URL");
        
        const { uploadURL, objectPath } = await urlResponse.json();
        
        const uploadResponse = await fetch(uploadURL, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        
        if (uploadResponse.ok) {
          setUploadedFiles(prev => [...prev, { name: file.name, id: objectPath }]);
        }
      }
      toast({ title: t("booking.filesUploaded") });
    } catch (error) {
      toast({ title: t("common.error"), variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const mutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const payload = {
        ...data,
        attachments: uploadedFiles.map(f => f.id),
      };
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || "Request failed");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t("booking.success"),
        duration: 5000,
      });
      form.reset();
      setUploadedFiles([]);
    },
    onError: (error: Error) => {
      let errorMessage = t("common.error");
      const errorCode = error.message;
      
      if (errorCode === "MISSING_FIELDS") {
        errorMessage = t("booking.errorMissingFields");
      } else if (errorCode === "NOTES_TOO_SHORT") {
        errorMessage = t("booking.errorNotesTooShort");
      } else if (errorCode === "PROHIBITED_CONTENT") {
        errorMessage = t("booking.errorProhibitedContent");
      } else if (errorCode.includes("RATE_LIMIT")) {
        errorMessage = t("booking.errorRateLimit").replace("{minutes}", "60");
      } else if (errorCode === "INVALID_DATA") {
        errorMessage = t("booking.errorInvalidData");
      }
      
      toast({
        title: errorMessage,
        variant: "destructive",
        duration: 8000,
      });
    },
  });

  const onSubmit = (data: BookingFormData) => {
    mutation.mutate(data);
  };

  const services = [
    { value: "traffic_violations", label: t("services.trafficViolations.title") },
    { value: "court_representation", label: t("services.courtRepresentation.title") },
    { value: "legal_consultation", label: t("services.legalConsultation.title") },
    { value: "mediation", label: t("services.mediation.title") },
    { value: "license_issues", label: t("services.licenseIssues.title") },
    { value: "accidents", label: t("services.accidents.title") },
  ];

  const isDateAvailable = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return availableDates.includes(dateStr);
  };

  const timeSlotsForSelectedDate = selectedDate ? getTimeSlotsForDate(selectedDate) : [];

  if (mutation.isSuccess) {
    return (
      <div className="min-h-screen py-12 flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="p-8 space-y-6">
            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
              <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-bold">{t("booking.success")}</h2>
            <Button 
              onClick={() => navigate("/my-orders")} 
              data-testid="button-view-status"
            >
              {t("booking.viewOrderStatus")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <SEO 
        title={t("seo.booking")}
        description={t("booking.subtitle")}
        keywords="book appointment, legal consultation, traffic lawyer appointment"
      />
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gold">{t("booking.title")}</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            {t("booking.subtitle")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-gold" />
              {t("booking.title")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {availableSlotsQuery.isLoading ? (
              <div className="py-8 text-center text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                {t("common.loading")}
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <CalendarIcon className="h-12 w-12 mx-auto mb-4 text-gold" />
                <p>{t("booking.noSlotsAvailable")}</p>
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("booking.fullName")}</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-booking-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("booking.phone")}</FormLabel>
                          <FormControl>
                            <Input {...field} type="tel" data-testid="input-booking-phone" />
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
                          <FormLabel>{t("booking.email")}</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" data-testid="input-booking-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="serviceType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("booking.serviceType")}</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-booking-service">
                              <SelectValue placeholder={t("booking.selectService")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {services.map((service) => (
                              <SelectItem key={service.value} value={service.value}>
                                {service.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="preferredDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>{t("booking.preferredDate")}</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full justify-start text-start font-normal",
                                    !field.value && "text-muted-foreground"
                                  )}
                                  data-testid="button-booking-date"
                                >
                                  <CalendarIcon className="me-2 h-4 w-4" />
                                  {field.value || t("booking.preferredDate")}
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value ? new Date(field.value) : undefined}
                                onSelect={(date) => {
                                  if (date) {
                                    field.onChange(format(date, "yyyy-MM-dd"));
                                    form.setValue("preferredTime", "");
                                  }
                                }}
                                disabled={(date) => {
                                  const today = new Date();
                                  today.setHours(0, 0, 0, 0);
                                  return date < today || !isDateAvailable(date);
                                }}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="preferredTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("booking.preferredTime")}</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            value={field.value}
                            disabled={!selectedDate || timeSlotsForSelectedDate.length === 0}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-booking-time">
                                <SelectValue placeholder={t("booking.selectTime")} />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {timeSlotsForSelectedDate.map((time) => (
                                <SelectItem key={time} value={time}>
                                  {time}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("booking.notes")}</FormLabel>
                        <FormControl>
                          <Textarea 
                            {...field} 
                            rows={4}
                            data-testid="textarea-booking-notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-3">
                    <FormLabel>{t("booking.attachFiles")}</FormLabel>
                    <div className="border-2 border-dashed rounded-lg p-6 text-center">
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*,.pdf,.doc,.docx"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                        data-testid="input-file-upload"
                      />
                      <label
                        htmlFor="file-upload"
                        className="cursor-pointer flex flex-col items-center gap-2"
                      >
                        {isUploading ? (
                          <Loader2 className="h-8 w-8 animate-spin text-gold" />
                        ) : (
                          <Upload className="h-8 w-8 text-gold" />
                        )}
                        <span className="text-sm text-muted-foreground">
                          {t("booking.uploadHint")}
                        </span>
                      </label>
                    </div>

                    {uploadedFiles.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {uploadedFiles.map((file) => (
                          <Badge key={file.id} variant="secondary" className="gap-2 py-1.5">
                            <File className="h-3 w-3" />
                            {file.name}
                            <button
                              type="button"
                              onClick={() => removeFile(file.id)}
                              className="hover-elevate rounded-full"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg space-y-1">
                    <p>• {t("booking.spamWarning")}</p>
                    <p>• {t("booking.editLimit")}</p>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={mutation.isPending}
                    data-testid="button-booking-submit"
                  >
                    {mutation.isPending ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      t("booking.submit")
                    )}
                  </Button>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
