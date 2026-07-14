
export const getRandomResponse = (from: string) => {
  const responses = [
    `Thank you for your message. We'll review the details and get back to you shortly.`,
    `Got it! Is there anything else you'd like to discuss about the upcoming charter?`,
    `Great to hear from you! I'll make a note of that and update our records accordingly.`,
    `Thanks for reaching out. We're looking forward to working with you on this charter.`,
    `I appreciate your prompt response. We'll make the necessary arrangements.`
  ];
  
  return responses[Math.floor(Math.random() * responses.length)];
};
