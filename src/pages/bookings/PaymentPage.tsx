// @ts-nocheck

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, CreditCard, User } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

// Define form schema
const paymentFormSchema = z.object({
  cardNumber: z
    .string()
    .min(16, { message: 'Card number must be 16 digits.' })
    .max(19, { message: 'Card number cannot exceed 19 characters.' })
    .refine(val => /^[\d\s-]+$/.test(val), {
      message: 'Card number can only contain digits, spaces, or hyphens.',
    }),
  cardHolder: z
    .string()
    .min(3, { message: 'Cardholder name must be at least 3 characters.' }),
  expiryDate: z
    .date({
      required_error: 'Expiry date is required.',
    })
    .refine(date => date > new Date(), {
      message: 'Expiry date must be in the future.',
    }),
  cvv: z
    .string()
    .min(3, { message: 'CVV must be 3 or 4 digits.' })
    .max(4, { message: 'CVV must be 3 or 4 digits.' })
    .refine(val => /^\d+$/.test(val), {
      message: 'CVV can only contain digits.',
    }),
});

type PaymentFormValues = z.infer<typeof paymentFormSchema>;

interface Booking {
  id: string;
  charter_id: string;
  skipper_id: string;
  status: string;
  start_date: string;
  end_date: string;
  vessel_details: {
    name: string;
    type: string;
    length: number;
  };
  charter_details: {
    name: string;
    email: string;
    company?: string;
  };
  total_price: number;
  created_at: string;
}

const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);

  // Initialize the form
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      cardNumber: '',
      cardHolder: '',
      cvv: '',
    },
  });

  // Fetch booking details
  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        if (!bookingId) return;
        
        const { data, error } = await supabase
          .from('bookings')
          .select('*')
          .eq('id', bookingId)
          .single();
        
        if (error) {
          throw error;
        }
        
        if (data) {
          setBooking(data);
        }
      } catch (error) {
        console.error('Error fetching booking details:', error);
        toast.error('Failed to load booking details. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchBookingDetails();
  }, [bookingId]);

  const onSubmit = async (values: PaymentFormValues) => {
    try {
      setProcessingPayment(true);
      
      // In a real application, this is where you'd integrate with a payment processor
      console.log('Processing payment with values:', values);
      
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update booking status to paid
      if (bookingId) {
        const { error } = await supabase
          .from('bookings')
          .update({ status: 'confirmed', payment_status: 'paid' })
          .eq('id', bookingId);
        
        if (error) {
          throw error;
        }
        
        toast.success('Payment successful! Your booking is now confirmed.');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      toast.error('Payment failed. Please try again or contact support.');
    } finally {
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-ocean-600"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-xl mx-auto">
          <CardHeader>
            <CardTitle>Booking Not Found</CardTitle>
            <CardDescription>
              We couldn't find the booking you're looking for.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto grid gap-8 md:grid-cols-[1fr_350px]">
        <Card>
          <CardHeader>
            <CardTitle>Complete Your Payment</CardTitle>
            <CardDescription>
              Secure payment for your booking with {booking.charter_details.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="cardHolder"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cardholder Name</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            placeholder="John Smith" 
                            {...field} 
                            className="pl-10"
                          />
                          <User className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cardNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Card Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            placeholder="4242 4242 4242 4242" 
                            {...field} 
                            className="pl-10"
                            onChange={(e) => {
                              // Format card number with spaces
                              const value = e.target.value.replace(/\s/g, '');
                              const formattedValue = value.replace(/(\d{4})/g, '$1 ').trim();
                              field.onChange(formattedValue);
                            }}
                            maxLength={19}
                          />
                          <CreditCard className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="expiryDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Expiry Date</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "MM/yyyy")
                                ) : (
                                  <span>MM/YYYY</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < new Date()
                              }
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
                    name="cvv"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CVV</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="123" 
                            {...field} 
                            maxLength={4}
                            type="password"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={processingPayment}
                >
                  {processingPayment ? "Processing..." : `Pay $${booking.total_price.toFixed(2)}`}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Booking Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-medium">Charter Details</h3>
              <p className="text-sm text-gray-600">{booking.charter_details.name}</p>
              {booking.charter_details.company && (
                <p className="text-sm text-gray-600">{booking.charter_details.company}</p>
              )}
            </div>
            <div>
              <h3 className="font-medium">Vessel</h3>
              <p className="text-sm text-gray-600">{booking.vessel_details.name}</p>
              <p className="text-sm text-gray-600">
                {booking.vessel_details.type} - {booking.vessel_details.length}ft
              </p>
            </div>
            <div>
              <h3 className="font-medium">Booking Period</h3>
              <p className="text-sm text-gray-600">
                {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
          <CardFooter className="border-t pt-4 flex justify-between">
            <span className="font-semibold">Total</span>
            <span className="font-bold text-lg">${booking.total_price.toFixed(2)}</span>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default PaymentPage;
