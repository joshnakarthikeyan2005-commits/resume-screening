import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface SupportRequest {
  ticket_id: string;
  message: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { ticket_id, message }: SupportRequest = await req.json();

    const { data: ticket, error: ticketError } = await supabase
      .from("support_tickets")
      .select("*")
      .eq("id", ticket_id)
      .single();

    if (ticketError) throw ticketError;

    const { data: messages, error: messagesError } = await supabase
      .from("support_messages")
      .select("*")
      .eq("ticket_id", ticket_id)
      .order("created_at", { ascending: true });

    if (messagesError) throw messagesError;

    const aiResponse = generateAIResponse(message, ticket.subject, messages);

    const { error: insertError } = await supabase
      .from("support_messages")
      .insert({
        ticket_id,
        sender_type: "ai",
        message: aiResponse,
      });

    if (insertError) throw insertError;

    const { error: updateError } = await supabase
      .from("support_tickets")
      .update({
        status: "in_progress",
        updated_at: new Date().toISOString()
      })
      .eq("id", ticket_id);

    if (updateError) throw updateError;

    return new Response(
      JSON.stringify({ success: true, response: aiResponse }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error in AI support:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});

function generateAIResponse(userMessage: string, subject: string, conversationHistory: any[]): string {
  const msgLower = userMessage.toLowerCase();
  const subjectLower = subject.toLowerCase();

  if (msgLower.includes("how") && (msgLower.includes("screen") || msgLower.includes("resume"))) {
    return "To screen resumes with our AI system:\n\n1. First, create a job posting under the 'Jobs' tab\n2. Add a candidate in the 'Candidates' section\n3. Click 'Upload Resume' on the candidate's card\n4. Select the job, paste the resume content, and fill in the details\n5. Click 'Upload & Screen' - our AI will automatically analyze the resume against the job requirements\n6. View the results in the 'Resumes' tab with detailed scoring and recommendations\n\nThe AI evaluates skills match, experience level, and education to provide an overall compatibility score!";
  }

  if (msgLower.includes("score") || msgLower.includes("scoring")) {
    return "Our AI scoring system evaluates candidates across four key dimensions:\n\n• Overall Score: Composite score (0-100) indicating general fit\n• Skills Match: How well candidate skills align with job requirements\n• Experience Score: Years of experience relative to job needs\n• Education Score: Educational background match\n\nScores of 80+ indicate highly recommended candidates, 60-79 are recommended, 40-59 are maybes, and below 40 are not recommended. Each result includes detailed AI analysis with strengths and weaknesses!";
  }

  if (msgLower.includes("multiple") || msgLower.includes("bulk")) {
    return "To screen multiple candidates efficiently:\n\n1. Add all candidates first in the 'Candidates' section\n2. For each candidate, use the 'Upload Resume' button\n3. Select the same job for all candidates you want to compare\n4. Upload and screen each resume - the process is quick!\n5. View all results in the 'Resumes' tab where you can filter by recommendation level\n\nYou can use the filters to view 'Highly Recommended' candidates across all your job postings. The system processes each resume in seconds!";
  }

  if (msgLower.includes("job") && msgLower.includes("create")) {
    return "Creating a job posting is easy:\n\n1. Go to the 'Jobs' tab\n2. Click the 'New Job' button\n3. Fill in the required information:\n   - Job Title\n   - Location\n   - Employment Type (Full-time, Part-time, Contract, Internship)\n   - Description\n   - Requirements (be specific - this helps our AI match candidates!)\n   - Optional: Salary Range\n4. Click 'Create Job'\n\nYour job will be active immediately and ready to receive candidate applications and resume screenings!";
  }

  if (msgLower.includes("analytics") || msgLower.includes("report")) {
    return "The Analytics dashboard provides valuable insights:\n\n• Total Screenings: Number of resumes processed\n• Average Score: Overall candidate quality indicator\n• Highly Recommended Count: Top-tier candidates identified\n• Top Skills: Most common skills across your candidate pool\n• Performance Insights: AI-generated trends and recommendations\n\nUse analytics to understand your talent pipeline, identify skill trends, and optimize your recruitment strategy. The data updates in real-time as you screen more candidates!";
  }

  if (msgLower.includes("help") || msgLower.includes("support") || conversationHistory.length <= 2) {
    return `Hello! I'm your AI recruitment assistant. I can help you with:\n\n• Screening resumes and understanding AI scores\n• Creating job postings and managing candidates\n• Understanding the analytics dashboard\n• Best practices for using the platform\n• Any technical questions about features\n\nWhat would you like to know about? Feel free to ask about any feature like "How do I screen multiple candidates?" or "What do the scores mean?"`;
  }

  if (msgLower.includes("thank")) {
    return "You're welcome! I'm here anytime you need assistance with the platform. Don't hesitate to reach out if you have more questions. Happy recruiting!";
  }

  if (msgLower.includes("candidate") && msgLower.includes("add")) {
    return "To add a new candidate:\n\n1. Navigate to the 'Candidates' tab\n2. Click 'Add Candidate'\n3. Fill in their information:\n   - Full Name and Email (required)\n   - Phone number\n   - LinkedIn URL\n   - Portfolio URL\n4. Click 'Add Candidate'\n\nOnce added, you can upload their resume and screen them for any active job posting. All candidate information is securely stored and easily accessible!";
  }

  return `I understand you're asking about "${subject}". Here are some ways I can help:\n\n• Explain how to screen resumes and view AI analysis\n• Guide you through creating jobs and adding candidates\n• Show you how to interpret scores and recommendations\n• Help you understand the analytics dashboard\n• Answer questions about platform features\n\nCould you please be more specific about what you'd like help with? For example, you could ask "How do I screen a resume?" or "What do the AI scores mean?"`;
}
