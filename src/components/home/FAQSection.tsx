
import { HelpCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
const FAQSection = () => {
  const faqs = [{
    question: "How does BuraCrew match me with the right crew?",
    answer: "Our AI-powered system analyzes your requirements, yacht specifications, and charter details to match you with crew members who have the exact skills, certifications, and availability you need. The matching algorithm considers experience levels, specializations, and previous performance ratings."
  }, {
    question: "What kind of maritime professionals can I find on BuraCrew?",
    answer: "Currently, BuraCrew offers skilled and verified skippers for your maritime needs. We are actively working on expanding our platform to include deckhands, engineers, chefs, stewards/stewardesses, and other specialized yacht crew in the near future. All crew members are verified and their qualifications are thoroughly checked."
  }, {
    question: "How can I verify crew credentials?",
    answer: "All credentials and certifications uploaded by crew members are verified by our team. You can view digital copies of certificates, licenses, and references directly on their profiles, along with verification badges indicating our authentication process."
  }, {
    question: "What are the costs of using BuraCrew?",
    answer: "Charter companies can choose from different subscription plans based on their hiring needs. Crew members can create profiles and apply for positions at no cost. For specific pricing details, please contact our sales team at support@buracrew.com."
  }, {
    question: "How far in advance should I book crew members?",
    answer: "We recommend booking crew at least 4-6 weeks in advance for peak season charters. For last-minute needs, our platform can still help you find available professionals, but options may be more limited during high season."
  }];
  return <section id="faqs" className="py-12 md:py-16 font-montserrat bg-slate-50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center gap-2 bg-sky-100 text-sky-800 px-4 py-1.5 rounded-full text-sm font-medium mb-3">
            <HelpCircle className="h-4 w-4" />
            <span>Frequently Asked Questions</span>
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-navy mb-4">
            Got Questions? We Have Answers
          </h2>
          <p className="text-navy/70 max-w-2xl mx-auto">
            Find answers to the most common questions about using BuraCrew for finding and managing maritime professionals.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => <AccordionItem key={index} value={`item-${index}`} className="border-b border-gray-200">
                <AccordionTrigger className="text-navy font-medium py-5 text-left hover:no-underline hover:text-sky-600">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-navy/80 pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>)}
          </Accordion>

          <div className="mt-10 text-center">
            <p className="text-navy/70 mb-4">
              Still have questions? We're here to help!
            </p>
            <a href="mailto:office@buracrew.com">
              <Button className="bg-[#2e5a88] hover:translate-y-[-2px] hover:shadow-md rounded-xl">
                Contact Support
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>;
};
export default FAQSection;
