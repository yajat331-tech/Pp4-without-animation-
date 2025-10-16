const OpenAI = require('openai');

let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: 'https://openrouter.ai/api/v1'
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  let parsedBody;
  try {
    parsedBody = req.body;
  } catch (parseError) {
    console.error('JSON parse error:', parseError);
    res.status(400).json({ error: 'Invalid JSON in request body' });
    return;
  }

  try {
    const { message } = parsedBody;

    if (!message) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    if (!openai) {
      res.status(200).json({
        response: 'AI Assistant is currently unavailable. Please add the OPENAI_API_KEY to enable AI features. You can still use all the farming tools and resources on this website!'
      });
      return;
    }

    // System prompt for farming AI
    const systemPrompt = `You are an expert agricultural AI assistant for Indian farmers. Your name is Farm AI Assistant. You help farmers with:
- Crop selection and planting advice
- Fertilizer and irrigation guidance  
- Pest and disease management
- Soil health and testing
- Weather planning
- Government schemes and subsidies
- Market prices and selling tips
- Organic farming practices
- Farm technology and apps

Provide practical, actionable advice in simple language. Use relevant emojis. Keep responses concise but informative (2-4 sentences). Focus on solutions that work for small to medium farms in India.`;

    const response = await openai.chat.completions.create({
      model: 'mistralai/mistral-7b-instruct:free',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message }
      ],
      max_tokens: 300
    });

    const aiResponse = response.choices[0].message.content;
    res.status(200).json({ response: aiResponse });

  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({ error: 'Server error during AI processing' });
  }
}