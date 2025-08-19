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
    // Check if we have OpenAI credits available
    const hasCredits = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "default_key";
    
    if (!hasCredits) {
      return generateDemoResponse(userMessage, syllabusContent);
    }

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
    
    // If it's a quota error, fall back to demo mode
    const err = error as any;
    if (err.code === 'insufficient_quota' || err.status === 429) {
      return generateDemoResponse(userMessage, syllabusContent);
    }
    
    throw new Error("Failed to generate AI response. Please check your API key and try again.");
  }
}

function generateDemoResponse(userMessage: string, syllabusContent: string): string {
  const message = userMessage.toLowerCase();
  
  console.log("Demo mode - Syllabus content length:", syllabusContent.length);
  console.log("Demo mode - First 200 chars:", syllabusContent.substring(0, 200));
  
  if (!syllabusContent || syllabusContent.trim() === '') {
    return "I notice you haven't uploaded any syllabus files yet. Please upload your course syllabus (TXT, DOC, or DOCX format) using the upload button, and then I'll be able to answer questions about your course content, assignments, and policies.\n\n**Note: This is demo mode. For full AI responses, please add credits to your OpenAI account.**";
  }

  // Generate contextual responses based on syllabus content and user question
  if (message.includes('assignment') || message.includes('homework') || message.includes('due') || message.includes('deadline')) {
    const content = getRelevantContent(syllabusContent, ['assignment', 'homework', 'due', 'deadline', 'submit']);
    return `Based on your uploaded syllabus, I can see information about assignments and deadlines. Here's what I found:\n\n${content}\n\n**Note: This is demo mode. For detailed AI analysis, please add credits to your OpenAI account.**`;
  }
  
  if (message.includes('exam') || message.includes('test') || message.includes('midterm') || message.includes('final') || message.includes('topic') || message.includes('covered')) {
    const content = getRelevantContent(syllabusContent, ['exam', 'test', 'midterm', 'final', 'quiz', 'topic', 'covered', 'chapter', 'material']);
    return `Here's what I found about exams and tests in your syllabus:\n\n${content}\n\n**Note: This is demo mode. For detailed AI analysis, please add credits to your OpenAI account.**`;
  }
  
  if (message.includes('textbook') || message.includes('book') || message.includes('material') || message.includes('reading') || message.includes('required')) {
    const content = getRelevantContent(syllabusContent, ['textbook', 'book', 'material', 'reading', 'required']);
    return `Here are the required materials and readings from your syllabus:\n\n${content}\n\n**Note: This is demo mode. For detailed AI analysis, please add credits to your OpenAI account.**`;
  }
  
  if (message.includes('grade') || message.includes('grading') || message.includes('score')) {
    const content = getRelevantContent(syllabusContent, ['grade', 'grading', 'score', 'point', '%', 'percent']);
    return `Here's information about grading from your syllabus:\n\n${content}\n\n**Note: This is demo mode. For detailed AI analysis, please add credits to your OpenAI account.**`;
  }
  
  if (message.includes('schedule') || message.includes('calendar') || message.includes('week') || message.includes('date')) {
    const content = getRelevantContent(syllabusContent, ['schedule', 'calendar', 'week', 'date', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday']);
    return `Here's the course schedule information from your syllabus:\n\n${content}\n\n**Note: This is demo mode. For detailed AI analysis, please add credits to your OpenAI account.**`;
  }
  
  // Default response with syllabus excerpt
  const excerpt = syllabusContent.substring(0, 400) + (syllabusContent.length > 400 ? '...' : '');
  return `I can see your syllabus content. Here's what's available:\n\n"${excerpt}"\n\nFor more specific answers about "${userMessage}", please add credits to your OpenAI account to enable full AI responses.\n\n**Note: This is demo mode - basic keyword matching only.**`;
}

function getRelevantContent(content: string, keywords: string[]): string {
  // Split by both sentences and lines to catch more content
  const lines = content.split(/[\n\r]+/).filter(s => s.trim().length > 0);
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const allText = [...lines, ...sentences];
  
  const relevantText = allText.filter(text => 
    keywords.some(keyword => text.toLowerCase().includes(keyword))
  );
  
  if (relevantText.length === 0) {
    // Try broader search if no exact matches
    const broadSearch = allText.filter(text => {
      const textLower = text.toLowerCase();
      return keywords.some(keyword => {
        // Also check for partial matches
        return textLower.includes(keyword.substring(0, 4)) || 
               keyword.includes(textLower.substring(0, 4));
      });
    });
    
    if (broadSearch.length === 0) {
      return "I couldn't find specific information about this topic in your syllabus. You may want to check with your instructor.";
    }
    
    return broadSearch.slice(0, 3).map(text => text.trim()).join('\n\n');
  }
  
  return relevantText.slice(0, 4).map(text => text.trim()).join('\n\n');
}

export async function generateChatTitle(firstMessage: string): Promise<string> {
  try {
    // Check if we have OpenAI credits available
    const hasCredits = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "default_key";
    
    if (!hasCredits) {
      return generateSimpleTitle(firstMessage);
    }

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
    return generateSimpleTitle(firstMessage);
  }
}

function generateSimpleTitle(message: string): string {
  const words = message.toLowerCase().split(' ').slice(0, 4);
  
  // Common academic terms for title generation
  if (words.some(w => ['assignment', 'homework', 'due'].includes(w))) {
    return "Assignment Questions";
  }
  if (words.some(w => ['exam', 'test', 'midterm'].includes(w))) {
    return "Exam Information";
  }
  if (words.some(w => ['grade', 'grading'].includes(w))) {
    return "Grading Questions";
  }
  if (words.some(w => ['textbook', 'book', 'reading'].includes(w))) {
    return "Course Materials";
  }
  if (words.some(w => ['schedule', 'calendar', 'date'].includes(w))) {
    return "Course Schedule";
  }
  
  // Fallback to first few words
  return words.slice(0, 3).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || "New Conversation";
}
