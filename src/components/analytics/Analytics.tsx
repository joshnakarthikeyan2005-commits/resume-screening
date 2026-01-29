import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { BarChart3, TrendingUp, Users, Award } from 'lucide-react';

export default function Analytics() {
  const [analytics, setAnalytics] = useState({
    totalScreenings: 0,
    avgScore: 0,
    highlyRecommended: 0,
    topSkills: [] as { skill: string; count: number }[]
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const { data: screenings, error } = await supabase
        .from('screening_results')
        .select('overall_score, recommendation');

      if (error) throw error;

      const { data: resumes, error: resumesError } = await supabase
        .from('resumes')
        .select('skills');

      if (resumesError) throw resumesError;

      const avgScore = screenings && screenings.length > 0
        ? Math.round(screenings.reduce((acc, curr) => acc + curr.overall_score, 0) / screenings.length)
        : 0;

      const highlyRecommended = screenings?.filter(s => s.recommendation === 'highly_recommended').length || 0;

      const skillsMap = new Map<string, number>();
      resumes?.forEach(resume => {
        resume.skills.forEach(skill => {
          skillsMap.set(skill, (skillsMap.get(skill) || 0) + 1);
        });
      });

      const topSkills = Array.from(skillsMap.entries())
        .map(([skill, count]) => ({ skill, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      setAnalytics({
        totalScreenings: screenings?.length || 0,
        avgScore,
        highlyRecommended,
        topSkills
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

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
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600 mt-2">Insights and trends from your screening data</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Total Screenings</p>
          <p className="text-3xl font-bold text-gray-900">{analytics.totalScreenings}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Average Score</p>
          <p className="text-3xl font-bold text-gray-900">{analytics.avgScore}%</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Award className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Highly Recommended</p>
          <p className="text-3xl font-bold text-gray-900">{analytics.highlyRecommended}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Top Skills in Demand</h2>
          </div>

          <div className="space-y-4">
            {analytics.topSkills.map((skill, idx) => {
              const maxCount = analytics.topSkills[0]?.count || 1;
              const percentage = (skill.count / maxCount) * 100;

              return (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{skill.skill}</span>
                    <span className="text-sm text-gray-500">{skill.count} candidates</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {analytics.topSkills.length === 0 && (
              <p className="text-gray-500 text-center py-8">No skills data available yet</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-green-100 p-2 rounded-lg">
              <Award className="w-5 h-5 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Performance Insights</h2>
          </div>

          <div className="space-y-6">
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold text-green-900 mb-2">Strong Candidate Pool</h3>
              <p className="text-sm text-green-700">
                Your screening process has identified {analytics.highlyRecommended} highly recommended candidates.
                {analytics.avgScore >= 70 && ' Your average match score indicates quality candidates.'}
              </p>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">AI Screening Benefits</h3>
              <p className="text-sm text-blue-700">
                AI-powered screening has processed {analytics.totalScreenings} resumes, saving approximately{' '}
                {Math.round(analytics.totalScreenings * 0.5)} hours of manual review time.
              </p>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">Hiring Efficiency</h3>
              <p className="text-sm text-purple-700">
                With {analytics.topSkills.length} unique skills tracked, you can quickly identify candidates with
                the specific expertise your team needs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
