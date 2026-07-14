import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { UserCircle, CalendarDays, Search, LayoutDashboard, FileText, AppWindow, Building2, Users, UserCheck, MessageSquare, FileSignature, BarChart, Mail, Send } from "lucide-react";
import Footer from "@/components/layout/Footer";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
const HowItWorks = () => {
  const [showContactForm, setShowContactForm] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    toast
  } = useToast();
  const fadeIn = {
    hidden: {
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6
      }
    }
  };
  const staggerChildren = {
    hidden: {
      opacity: 0
    },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setShowContactForm(false);
      setCompanyName("");
      setEmail("");
      setMessage("");
      toast({
        title: "Message sent!",
        description: "We'll get back to you as soon as possible."
      });
    }, 1000);
  };
  return <div className="min-h-screen bg-white font-montserrat">
      <Helmet>
        <title>How BuraCrew Works — Crew Matching for Charter Companies</title>
        <meta name="description" content="See how BuraCrew connects charter companies with verified skippers and crew: profiles, availability calendars, smart matching, bookings and messaging in one hub." />
        <link rel="canonical" href="https://buracrew.lovable.app/how-it-works" />
        <meta property="og:title" content="How BuraCrew Works" />
        <meta property="og:description" content="Step-by-step guide for skippers and charter companies using the BuraCrew platform." />
        <meta property="og:url" content="https://buracrew.lovable.app/how-it-works" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: "How to hire verified yacht crew with BuraCrew",
          step: [
            { "@type": "HowToStep", name: "Register & create a charter account", text: "Set up your organization's profile and access the dashboard." },
            { "@type": "HowToStep", name: "Browse or match with crew", text: "Use filters or automated matching to find skippers and crew." },
            { "@type": "HowToStep", name: "Review crew profiles", text: "View licenses, ratings, guest compatibility and availability." },
            { "@type": "HowToStep", name: "Manage bookings", text: "Track active and past bookings and crew availability." },
            { "@type": "HowToStep", name: "Communicate directly", text: "Coordinate with crew through built-in messaging." },
          ],
        })}</script>
      </Helmet>
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-8 bg-gradient-to-b from-sky-50 to-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h1 initial="hidden" animate="visible" variants={fadeIn} className="text-3xl md:text-5xl font-bold text-navy mb-3 font-montserrat">
              How BuraCrew Works
            </motion.h1>
            <motion.p initial="hidden" animate="visible" variants={fadeIn} className="text-lg md:text-xl text-navy/70 mb-6">
              BuraCrew is a professional B2B platform created exclusively for charter companies and crew professionals. 
              Whether you're looking to find trusted crew or streamline operations with existing team members, 
              BuraCrew gives you one central, efficient space to manage it all.
            </motion.p>
            <motion.div initial="hidden" animate="visible" variants={fadeIn} className="flex justify-center mb-4">
              <Link to="/register" className="w-full max-w-md">
                <Button className="bg-[#2e5a88] hover:bg-[#254a70] text-white rounded-full px-8 py-6 h-auto w-full">
                  Get Started
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* For Skippers & Crew Section */}
      <section className="py-8 bg-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Skippers & Crew Column */}
            <motion.div initial="hidden" whileInView="visible" viewport={{
            once: true
          }} variants={staggerChildren} className="space-y-8">
              <div className="text-center md:text-left">
                <h2 className="text-2xl md:text-3xl font-bold text-navy mb-1">For Skippers & Crew</h2>
              </div>

              <div className="relative">
                {/* Connecting Line */}
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-sky-200"></div>
                
                <motion.div variants={fadeIn} className="flex gap-4 relative">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <UserCircle className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">1. Create Your Profile</h3>
                    <p className="text-navy/70">
                      Register as a crew member and complete your digital CV. Include licenses, certifications, 
                      vessel experience, languages, and your preferred working locations. You can also highlight 
                      your preferences such as guest type, smoking, and sailing style.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <CalendarDays className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">2. Set Your Season Availability</h3>
                    <p className="text-navy/70">
                      Define your start and end dates, and block off unavailable days directly from your calendar.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <Search className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">3. Get Discovered or Matched</h3>
                    <p className="text-navy/70">
                      Charter companies can find your profile directly or use the smart matching tool to be 
                      paired based on your experience, ratings, and preferences.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <LayoutDashboard className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">4. Stay Organized</h3>
                    <p className="text-navy/70">
                      Track bookings, manage schedules through your personal calendar, and communicate directly 
                      with charters in the messaging section. Your dashboard also shows your earnings, upcoming 
                      trips, and booking history.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <FileText className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">5. Keep a Verified Record</h3>
                    <p className="text-navy/70">
                      Log completed trips in your personal logbook to build your track record. Over time, 
                      this becomes your trusted digital sailing portfolio.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <AppWindow className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">6. One Seamless Hub</h3>
                    <p className="text-navy/70">
                      From weather updates to crew messaging, everything is in one place. No more switching 
                      between apps.
                    </p>
                  </div>
                </motion.div>
              </div>
            </motion.div>

            {/* Charter Companies Column */}
            <motion.div initial="hidden" whileInView="visible" viewport={{
            once: true
          }} variants={staggerChildren} className="space-y-8">
              <div className="text-center md:text-left">
                <h2 className="text-2xl md:text-3xl font-bold text-navy mb-1">For Charter Companies</h2>
              </div>

              <div className="relative">
                {/* Connecting Line */}
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-sky-200"></div>
                
                <motion.div variants={fadeIn} className="flex gap-4 relative">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <Building2 className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">1. Register & Create a Charter Account</h3>
                    <p className="text-navy/70">
                      Get started by setting up your organization's profile. From there, your dashboard gives you 
                      full access to crew operations.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <Users className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">2. Browse or Match with Crew</h3>
                    <p className="text-navy/70">
                      Use advanced filters or our automated matching system to find skippers and crew who meet 
                      your exact trip needs and guest preferences.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <UserCheck className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">3. Review Crew Profiles</h3>
                    <p className="text-navy/70">
                      View full crew details, licenses, past ratings, guest compatibility, and availability 
                      before sending booking requests.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <LayoutDashboard className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">4. Manage Bookings with Ease</h3>
                    <p className="text-navy/70">
                      Track active and past bookings, confirm hires, monitor crew availability, and stay up 
                      to date on upcoming trips—all from your dashboard.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <MessageSquare className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">5. Communicate Directly</h3>
                    <p className="text-navy/70">
                      Use the built-in messaging system for seamless coordination, updates, and agreement 
                      finalizations.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <FileSignature className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">6. Digital Contracts & Payments (Coming Soon)</h3>
                    <p className="text-navy/70">
                      Say goodbye to paperwork. Soon, you'll be able to create and store digital contracts and 
                      handle payments securely through Bo-Crew.
                    </p>
                  </div>
                </motion.div>

                <motion.div variants={fadeIn} className="flex gap-4 relative mt-8">
                  <div className="shrink-0 w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center z-10">
                    <BarChart className="h-5 w-5 text-ocean-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy mb-2">7. Operational Efficiency</h3>
                    <p className="text-navy/70">
                      Even for recurring crew members, Bo-Crew acts as your digital operations hub—with calendar 
                      syncing, real-time updates, and crew management tools.
                    </p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-sky-50">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-navy mb-6">To learn more about us and get free demo of the system contact us</h2>
          
          {!showContactForm ? <Button onClick={() => setShowContactForm(true)} className="bg-[#2e5a88] hover:bg-[#254a70] text-white rounded-full px-8 py-6 h-auto w-full max-w-md mx-auto flex items-center justify-center gap-2">
              <Mail className="h-5 w-5" />
              Contact Us
            </Button> : <motion.form initial="hidden" animate="visible" variants={fadeIn} onSubmit={handleSubmit} className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-md">
              <div className="mb-4">
                <label htmlFor="companyName" className="block text-sm font-medium text-navy mb-1 text-left">
                  Company Name
                </label>
                <Input id="companyName" type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Your Company Name" required className="w-full border-gray-300 border-2 rounded-2xl" />
              </div>
              
              <div className="mb-4">
                <label htmlFor="email" className="block text-sm font-medium text-navy mb-1 text-left">
                  Email
                </label>
                <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required className="w-full border-gray-300 border-2 rounded-2xl" />
              </div>
              
              <div className="mb-4">
                <label htmlFor="message" className="block text-sm font-medium text-navy mb-1 text-left">
                  Message
                </label>
                <Textarea id="message" value={message} onChange={e => setMessage(e.target.value)} placeholder="Tell us what you're looking for..." required className="w-full min-h-[120px] border-gray-300 border-2 rounded-2xl" />
              </div>
              
              <div className="flex gap-3">
                <Button type="submit" disabled={isSubmitting} className="bg-ocean-600 hover:bg-ocean-700 text-white w-full bg-[_#2e5a88]">
                  {isSubmitting ? "Sending..." : "Send Message"}
                  {!isSubmitting && <Send className="ml-2 h-4 w-4" />}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowContactForm(false)} className="border-gray-300">
                  Cancel
                </Button>
              </div>
            </motion.form>}
        </div>
      </section>

      <Footer />
    </div>;
};
export default HowItWorks;