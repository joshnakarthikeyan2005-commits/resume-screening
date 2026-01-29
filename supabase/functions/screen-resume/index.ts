import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ScreeningRequest {
  resume_id: string;
  job_id: string;
  candidate_id: string;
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

    const { resume_id, job_id, candidate_id }: ScreeningRequest = await req.json();

    const { data: resume, error: resumeError } = await supabase
      .from("resumes")
      .select("*, candidates(*)")
      .eq("id", resume_id)
      .single();

    if (resumeError) throw resumeError;

    const { data: job, error: jobError } = await supabase
      .from("jobs")
      .select("*")
      .eq("id", job_id)
      .single();

    if (jobError) throw jobError;

    const skillsMatchScore = calculateSkillsMatch(resume.skills, job.requirements);
    const experienceScore = calculateExperienceScore(resume.experience_years, job.requirements);
    const educationScore = calculateEducationScore(resume.education, job.requirements);
    const overallScore = Math.round((skillsMatchScore + experienceScore + educationScore) / 3);

    let recommendation: string;
    if (overallScore >= 80) recommendation = "highly_recommended";
    else if (overallScore >= 60) recommendation = "recommended";
    else if (overallScore >= 40) recommendation = "maybe";
    else recommendation = "not_recommended";

    const aiSummary = generateAISummary(resume, job, overallScore);
    const strengths = identifyStrengths(resume, job);
    const weaknesses = identifyWeaknesses(resume, job);

    const { data: result, error: insertError } = await supabase
      .from("screening_results")
      .insert({
        resume_id,
        job_id,
        candidate_id,
        overall_score: overallScore,
        skills_match_score: skillsMatchScore,
        experience_score: experienceScore,
        education_score: educationScore,
        ai_summary: aiSummary,
        strengths,
        weaknesses,
        recommendation,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    return new Response(
      JSON.stringify({ success: true, result }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error screening resume:", error);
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

function calculateSkillsMatch(candidateSkills: string[], requirements: string): number {
  const reqLower = requirements.toLowerCase();
  const matchedSkills = candidateSkills.filter(skill =>
    reqLower.includes(skill.toLowerCase())
  );

  if (candidateSkills.length === 0) return 50;

  const baseScore = (matchedSkills.length / Math.max(candidateSkills.length, 5)) * 100;
  return Math.min(Math.round(baseScore), 100);
}

function calculateExperienceScore(years: number, requirements: string): number {
  const reqLower = requirements.toLowerCase();

  let requiredYears = 0;
  const yearsMatch = reqLower.match(/(\d+)\+?\s*years?/i);
  if (yearsMatch) {
    requiredYears = parseInt(yearsMatch[1]);
  }

  if (years >= requiredYears + 2) return 100;
  if (years >= requiredYears) return 90;
  if (years >= requiredYears - 1) return 70;
  if (years >= requiredYears - 2) return 50;
  return 30;
}

function calculateEducationScore(education: string, requirements: string): number {
  if (!education) return 50;

  const eduLower = education.toLowerCase();
  const reqLower = requirements.toLowerCase();

  const hasMasters = eduLower.includes("master") || eduLower.includes("msc") || eduLower.includes("m.s");
  const hasBachelors = eduLower.includes("bachelor") || eduLower.includes("bsc") || eduLower.includes("b.s");

  const requiresMasters = reqLower.includes("master");
  const requiresBachelors = reqLower.includes("bachelor") || reqLower.includes("degree");

  if (requiresMasters) {
    if (hasMasters) return 100;
    if (hasBachelors) return 70;
    return 40;
  }

  if (requiresBachelors) {
    if (hasMasters) return 100;
    if (hasBachelors) return 90;
    return 50;
  }

  return 75;
}

function generateAISummary(resume: any, job: any, score: number): string {
  const candidate = resume.candidates;

  if (score >= 80) {
    return `${candidate.full_name} is an excellent match for the ${job.title} position. Their skill set aligns well with the job requirements, and they bring ${resume.experience_years} years of relevant experience. This candidate demonstrates strong qualifications and should be prioritized for interview.`;
  } else if (score >= 60) {
    return `${candidate.full_name} shows good potential for the ${job.title} role. With ${resume.experience_years} years of experience and relevant skills, they meet most of the key requirements. Consider this candidate for further evaluation and interview.`;
  } else if (score >= 40) {
    return `${candidate.full_name} has some qualifications relevant to the ${job.title} position, but may not fully meet all requirements. Their ${resume.experience_years} years of experience and skill set show potential, but gaps exist. Consider if training or development could bridge these gaps.`;
  } else {
    return `${candidate.full_name}'s profile shows limited alignment with the ${job.title} requirements. While they bring ${resume.experience_years} years of experience, significant skill and qualification gaps exist that may make them less suitable for this specific role.`;
  }
}

function identifyStrengths(resume: any, job: any): string[] {
  const strengths: string[] = [];

  if (resume.experience_years >= 5) {
    strengths.push(`Extensive experience with ${resume.experience_years} years in the field`);
  } else if (resume.experience_years >= 3) {
    strengths.push(`Solid experience with ${resume.experience_years} years of relevant work`);
  }

  if (resume.skills.length >= 5) {
    strengths.push(`Diverse skill set with ${resume.skills.length} technical competencies`);
  }

  const reqLower = job.requirements.toLowerCase();
  const matchedSkills = resume.skills.filter((skill: string) =>
    reqLower.includes(skill.toLowerCase())
  );

  if (matchedSkills.length > 0) {
    strengths.push(`Direct experience with required skills: ${matchedSkills.slice(0, 3).join(", ")}`);
  }

  if (resume.education && (resume.education.toLowerCase().includes("master") || resume.education.toLowerCase().includes("bachelor"))) {
    strengths.push(`Strong educational background: ${resume.education}`);
  }

  if (strengths.length === 0) {
    strengths.push("Demonstrates basic qualifications for the role");
  }

  return strengths;
}

function identifyWeaknesses(resume: any, job: any): string[] {
  const weaknesses: string[] = [];

  if (resume.experience_years < 2) {
    weaknesses.push("Limited professional experience in the field");
  }

  const reqLower = job.requirements.toLowerCase();
  const unmatchedRequirements: string[] = [];

  const commonSkills = ["leadership", "management", "communication", "teamwork"];
  commonSkills.forEach(skill => {
    if (reqLower.includes(skill) && !resume.skills.some((s: string) => s.toLowerCase().includes(skill))) {
      unmatchedRequirements.push(skill);
    }
  });

  if (unmatchedRequirements.length > 0) {
    weaknesses.push(`Missing some preferred qualifications: ${unmatchedRequirements.join(", ")}`);
  }

  if (resume.skills.length < 3) {
    weaknesses.push("Limited technical skill diversity demonstrated");
  }

  if (weaknesses.length === 0) {
    weaknesses.push("Minor gaps in some secondary qualifications");
  }

  return weaknesses;
}
