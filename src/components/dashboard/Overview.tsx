import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Briefcase, Users, FileText, TrendingUp } from 'lucide-react';

export default function Overview() {
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeCandidates: 0,
    totalResumes: 0,
    avgScore: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [jobsData, candidatesData, resumesData, scoresData] = await Promise.all([
        supabase.from('jobs').select('id', { count: 'exact', head: true }),
        supabase.from('candidates').select('id', { count: 'exact', head: true }),
        supabase.from('resumes').select('id', { count: 'exact', head: true }),
        supabase.from('screening_results').select('overall_score')
      ]);

      const avgScore = scoresData.data && scoresData.data.length > 0
        ? Math.round(scoresData.data.reduce((acc, curr) => acc + curr.overall_score, 0) / scoresData.data.length)
        : 0;

      setStats({
        totalJobs: jobsData.count || 0,
        activeCandidates: candidatesData.count || 0,
        totalResumes: resumesData.count || 0,
        avgScore
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Active Jobs', value: stats.totalJobs, icon: Briefcase, color: 'bg-blue-500' },
    { label: 'Total Candidates', value: stats.activeCandidates, icon: Users, color: 'bg-green-500' },
    { label: 'Resumes Screened', value: stats.totalResumes, icon: FileText, color: 'bg-orange-500' },
    { label: 'Avg Match Score', value: `${stats.avgScore}%`, icon: TrendingUp, color: 'bg-purple-500' },
  ];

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
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-600 mt-2">Welcome to your AI-powered recruitment platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">AI-Powered Resume Screening</h2>
        <p className="text-blue-100 mb-6 max-w-2xl">
          Our advanced AI analyzes resumes against job requirements, scoring candidates on skills,
          experience, and education. Get instant insights and recommendations to make better hiring decisions faster.
        </p>
        <div className="flex flex-wrap gap-4">
          <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
            <span className="text-sm">Intelligent Matching</span>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
            <span className="text-sm">Automated Scoring</span>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
            <span className="text-sm">24/7 AI Support</span>
          </div>
        </div>
      </div>
    </div>
  );
}
