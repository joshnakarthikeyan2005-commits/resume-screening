import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { FileText, TrendingUp, Award, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface ScreeningResult {
  id: string;
  overall_score: number;
  skills_match_score: number;
  experience_score: number;
  education_score: number;
  ai_summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendation: string;
  created_at: string;
  candidates: {
    full_name: string;
    email: string;
  };
  jobs: {
    title: string;
  };
  resumes: {
    skills: string[];
    experience_years: number;
    education: string;
  };
}

export default function ResumesView() {
  const [results, setResults] = useState<ScreeningResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const { data, error } = await supabase
        .from('screening_results')
        .select(`
          *,
          candidates (full_name, email),
          jobs (title),
          resumes (skills, experience_years, education)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setResults(data || []);
    } catch (error) {
      console.error('Error fetching results:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRecommendationBadge = (recommendation: string) => {
    const badges = {
      highly_recommended: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Highly Recommended' },
      recommended: { color: 'bg-blue-100 text-blue-700', icon: Award, label: 'Recommended' },
      maybe: { color: 'bg-yellow-100 text-yellow-700', icon: AlertTriangle, label: 'Maybe' },
      not_recommended: { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Not Recommended' }
    };
    return badges[recommendation as keyof typeof badges] || badges.maybe;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredResults = results.filter(result => {
    if (filter === 'all') return true;
    return result.recommendation === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">AI Screening Results</h1>
        <p className="text-gray-600 mt-2">View and analyze candidate screening results</p>
      </div>

      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        {['all', 'highly_recommended', 'recommended', 'maybe', 'not_recommended'].map((option) => (
          <button
            key={option}
            onClick={() => setFilter(option)}
            className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              filter === option
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {option === 'all' ? 'All' : option.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredResults.map((result) => {
          const badge = getRecommendationBadge(result.recommendation);
          const Icon = badge.icon;

          return (
            <div key={result.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{result.candidates.full_name}</h3>
                    <p className="text-gray-600">{result.candidates.email}</p>
                    <p className="text-sm text-gray-500 mt-1">Applied for: {result.jobs.title}</p>
                  </div>
                </div>
                <div className={`flex items-center space-x-2 px-3 py-2 rounded-full ${badge.color}`}>
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{badge.label}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Overall Score</p>
                  <p className={`text-3xl font-bold ${getScoreColor(result.overall_score)}`}>
                    {result.overall_score}%
                  </p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Skills Match</p>
                  <p className={`text-3xl font-bold ${getScoreColor(result.skills_match_score)}`}>
                    {result.skills_match_score}%
                  </p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Experience</p>
                  <p className={`text-3xl font-bold ${getScoreColor(result.experience_score)}`}>
                    {result.experience_score}%
                  </p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Education</p>
                  <p className={`text-3xl font-bold ${getScoreColor(result.education_score)}`}>
                    {result.education_score}%
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4" />
                  <span>AI Summary</span>
                </h4>
                <p className="text-gray-700 bg-blue-50 p-4 rounded-lg">{result.ai_summary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="font-semibold text-green-700 mb-3 flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>Strengths</span>
                  </h4>
                  <ul className="space-y-2">
                    {result.strengths.map((strength, idx) => (
                      <li key={idx} className="flex items-start space-x-2 text-sm text-gray-700">
                        <span className="text-green-500 mt-0.5">•</span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-red-700 mb-3 flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Areas for Improvement</span>
                  </h4>
                  <ul className="space-y-2">
                    {result.weaknesses.map((weakness, idx) => (
                      <li key={idx} className="flex items-start space-x-2 text-sm text-gray-700">
                        <span className="text-red-500 mt-0.5">•</span>
                        <span>{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="text-sm font-medium text-gray-700">Skills:</span>
                  {result.resumes.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="flex items-center space-x-6 text-sm text-gray-600">
                  <span>Experience: {result.resumes.experience_years} years</span>
                  <span>Education: {result.resumes.education}</span>
                </div>
              </div>
            </div>
          );
        })}

        {filteredResults.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No screening results available yet. Upload and screen resumes to see results here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
