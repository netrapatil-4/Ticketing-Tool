const { getTicketSuggestion } = require('../services/aiService');

// POST /api/ai/suggest
// Accepts a ticket description and returns a structured suggestion from OpenAI.
const suggest = async (req, res, next) => {
  try {
    const { description } = req.body;

    if (!description || !description.trim()) {
      return res
        .status(400)
        .json({ message: 'Description is required for AI suggestion' });
    }

    const suggestion = await getTicketSuggestion(description);

    res.json({
      suggestion,
    });
  } catch (error) {
    // Deliberately avoid leaking internal errors or configuration details.
    console.error('AI suggestion error:', error.message);
    res.status(500).json({
      message: 'Failed to generate AI suggestion',
    });
  }
};

module.exports = {
  suggest,
};

