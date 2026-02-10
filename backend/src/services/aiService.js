const OpenAI = require('openai');

// Service responsible for talking to OpenAI.
// Keeps vendor-specific logic out of controllers.
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const getTicketSuggestion = async (description) => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content:
          'You are a professional IT helpdesk assistant. Provide clear step-by-step troubleshooting suggestions for the described issue. Keep response concise and practical.',
      },
      {
        role: 'user',
        content: description,
      },
    ],
    temperature: 0.3,
  });

  const suggestion = response.choices?.[0]?.message?.content?.trim();
  if (!suggestion) {
    throw new Error('Empty suggestion from OpenAI');
  }

  return suggestion;
};

module.exports = {
  getTicketSuggestion,
};

