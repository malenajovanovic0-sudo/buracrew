
import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CTASection = () => {
  return (
    <section className="py-16 bg-sky-50">
      <div className="container mx-auto px-4 md:px-6 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-navy mb-6">Ready to transform your charter operations?</h2>
        <p className="text-lg text-navy/70 mb-8 max-w-2xl mx-auto">
          Join BuraCrew today and discover how our platform can help you find the best maritime professionals
          and manage your operations more efficiently.
        </p>
        <Link to="/register" className="inline-block w-full max-w-md">
          <Button className="bg-[#2E5A88] hover:bg-[#254a70] hover:translate-y-[-2px] hover:shadow-md text-white rounded-xl px-8 py-6 h-auto w-full">
            Become a Partner
          </Button>
        </Link>
      </div>
    </section>
  );
};

export default CTASection;
