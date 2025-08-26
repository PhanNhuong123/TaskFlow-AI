import React, { useState, useEffect } from 'react';

function IssueList() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/reports');
      
      if (response.ok) {
        const result = await response.json();
        // API trả về { status: 'success', data: [...], pagination: {...} }
        // Cần truy cập thuộc tính data để lấy mảng các báo cáo
        if (result.status === 'success' && Array.isArray(result.data)) {
          setIssues(result.data);
        } else {
          console.error('Unexpected API response format:', result);
          setError('Định dạng dữ liệu không đúng từ server');
        }
      } else {
        setError('Không thể tải danh sách báo cáo');
      }
    } catch (error) {
      console.error('Error fetching issues:', error);
      setError('Có lỗi xảy ra khi tải danh sách báo cáo');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getEnvironmentColor = (environment) => {
    switch (environment) {
      case 'production':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'staging':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'development':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-lg text-gray-600">Đang tải danh sách báo cáo...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center">
              <div className="text-red-600 text-6xl mb-4">⚠️</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Có lỗi xảy ra</h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <button
                onClick={fetchIssues}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200"
              >
                Thử lại
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              📋 Danh sách Báo cáo Vấn đề
            </h1>
            <div className="text-sm text-gray-500">
              Tổng cộng: {issues.length} báo cáo
            </div>
          </div>

          {issues.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">Chưa có báo cáo nào</h3>
              <p className="text-gray-500">Hãy là người đầu tiên báo cáo vấn đề!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {issues.map((issue) => (
                <div key={issue.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-semibold text-gray-900">{issue.title}</h3>
                    <div className="flex space-x-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(issue.severity)}`}>
                        {issue.severity === 'critical' && 'Nghiêm trọng'}
                        {issue.severity === 'high' && 'Cao'}
                        {issue.severity === 'medium' && 'Trung bình'}
                        {issue.severity === 'low' && 'Thấp'}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getEnvironmentColor(issue.environment)}`}>
                        {issue.environment === 'production' && 'Production'}
                        {issue.environment === 'staging' && 'Staging'}
                        {issue.environment === 'development' && 'Development'}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mb-4">{issue.description}</p>
                  
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <span>👤 {issue.author || 'Ẩn danh'}</span>
                      <span>📅 {new Date(issue.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-blue-600">#{issue.id}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default IssueList;
