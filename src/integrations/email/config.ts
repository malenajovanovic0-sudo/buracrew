import { supabase } from "@/integrations/supabase/client";

export const sendWelcomeEmail = async (
  email: string,
  name: string,
  role: string
) => {
  try {
    const { data, error } = await supabase.functions.invoke(
      "send-welcome-email",
      {
        body: { email, name, role },
      }
    );

    if (error) throw error;

    // console.log("Welcome email sent successfully");
  } catch (error) {
    console.error("Error sending welcome email:", error);
    throw error;
  }
};

// Test function to send a welcome email
// export const testWelcomeEmail = async () => {
//   try {
//     await sendWelcomeEmail(
//       "selim@buracrew.com", // Replace with your test email
//       "Selim Cherif",
//       "skipper"
//     );
//     // console.log("Test welcome email sent successfully");
//   } catch (error) {
//     console.error("Error sending test welcome email:", error);
//   }
// };
