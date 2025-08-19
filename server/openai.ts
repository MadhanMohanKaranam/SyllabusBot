import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateSyllabusResponse(
  userMessage: string, 
  syllabusContent: string
): Promise<string> {
  try {
    const systemPrompt = `You are a helpful academic assistant that answers questions about course syllabi. 
    You have access to the following syllabus content:

    ${syllabusContent}

    Please answer the user's question based on the syllabus content provided. Be specific and reference relevant parts of the syllabus when possible. If the question cannot be answered from the syllabus content, politely explain that the information is not available in the provided documents.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    return response.choices[0].message.content || "I apologize, but I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to generate AI response. Please check your API key and try again.");
  }
}

export async function generateChatTitle(firstMessage: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Generate a short, descriptive title (max 6 words) for a chat conversation based on the first user message. The title should capture the main topic or question."
        },
        {
          role: "user",
          content: firstMessage
        }
      ],
      max_tokens: 20,
      temperature: 0.5
    });

    return response.choices[0].message.content?.trim() || "New Conversation";
  } catch (error) {
    console.error("Error generating chat title:", error);
    return "New Conversation";
  }
}
