import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";

const defaultFaqs = [
  {
    question: "How does NutriLife track my calories?",
    answer:
      "NutriLife uses advanced AI meal scanning. Just snap a photo of your food, and our engine automatically calculates the calorie count and macronutrient breakdown (Protein, Carbs, Fats) for you."
  },
  {
    question: "Can I set custom nutritional goals?",
    answer:
      "Yes! In your Profile settings, you can define your age, weight, and activity level. NutriLife will then calculate a personalized daily calorie goal based on whether you want to lose fat, maintain, or gain muscle."
  },
  {
    question: "What are Meal Reminders?",
    answer:
      "Meal Reminders are personalized alerts you can set for different times of the day (Breakfast, Lunch, etc.) to ensure you stay on track with your nutritional plan and never miss a meal."
  }
];

export const Faq5 = ({
  badge = "FAQ",
  heading = "Common Questions & Answers",
  description = "Find out all the essential details about NutriLife and how it helps you master your nutrition.",
  faqs = defaultFaqs
}) => {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container px-4 mx-auto max-w-3xl">
        <div className="text-center mb-14">
          <Badge className="text-xs font-medium px-4 py-1.5 rounded-full">{badge}</Badge>
          <h2 className="mt-4 text-3xl md:text-4xl font-bold tracking-tight text-foreground">{heading}</h2>
          <p className="mt-4 font-medium text-muted-foreground text-sm max-w-2xl mx-auto">{description}</p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="rounded-2xl border border-border/60 bg-card/70 backdrop-blur-sm px-6 shadow-sm hover:border-primary/30 transition-colors duration-300"
            >
              <AccordionTrigger className="text-left font-bold text-foreground hover:no-underline py-5">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};
