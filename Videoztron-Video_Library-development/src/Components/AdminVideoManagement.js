import React, { useState } from 'react';
import axios from 'axios';
import { useToast } from '../index';

const AdminVideoManagement = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  
  const API_BASE_URL = 'http://localhost:5000/api';
  
  const handleVideoUpload = async (e) => {
      e.preventDefault();
      
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
          showToast('error', '', 'Please login as admin first');
          return;
      }
      
      // Add file size validation
      const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB
      const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024; // 5MB
      
      if (!videoFile || !thumbnail) {
          showToast('error', '', 'Please select both video and thumbnail files');
          return;
      }
      
      if (videoFile.size > MAX_VIDEO_SIZE) {
          showToast('error', '', 'Video file size should be less than 100MB');
          return;
      }
      
      if (thumbnail.size > MAX_THUMBNAIL_SIZE) {
          showToast('error', '', 'Thumbnail size should be less than 5MB');
          return;
      }
      
      setLoading(true);
      
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('videoFile', videoFile);
      formData.append('thumbnailFile', thumbnail);
  
      try {
        console.log('Starting upload...');
        
        // Modified axios configuration
        const response = await axios.post(`${API_BASE_URL}/videos/upload`, formData, {
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Accept': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization'
          },
          withCredentials: false, // Important for CORS
          timeout: 600000, // 10 minutes timeout
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            console.log('Upload Progress:', percentCompleted + '%');
          }
        });
        
        console.log('Upload response:', response.data);
        
        if (response.data.success) {
          showToast('success', '', 'Video uploaded successfully!');
          setTitle('');
          setDescription('');
          setVideoFile(null);
          setThumbnail(null);
          
          // Reset file input fields
          const fileInputs = document.querySelectorAll('input[type="file"]');
          fileInputs.forEach(input => input.value = '');
          
          fetchVideos();
        } else {
          throw new Error(response.data.message || 'Upload failed');
        }
      } catch (error) {
        console.error('Error details:', error);
        
        // Enhanced error handling
        if (error.code === 'ECONNABORTED') {
          showToast('error', '', 'Upload timed out. Please try again with a smaller file or check your connection.');
        } else if (!error.response) {
          // Log more details about the network error
          console.error('Network Error Details:', {
            error: error.message,
            config: error.config,
            request: error.request
          });
          showToast('error', '', `Network error: ${error.message}. Please check your internet connection and try again.`);
        } else if (error.response.status === 413) {
          showToast('error', '', 'File too large. Please try with a smaller file.');
        } else {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to upload video. Please try again.';
          showToast('error', '', errorMessage);
        }
      } finally {
        setLoading(false);
      }
  };
  
  const handleDeleteVideo = async (videoId) => {
      try {
        await axios.delete(`${API_BASE_URL}/videos/${videoId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
          }
        });
        fetchVideos();
        showToast('success', '', 'Video deleted successfully!');
      } catch (error) {
        console.error('Error deleting video:', error);
        showToast('error', '', 'Failed to delete video. Please try again.');
      }
  };
  
  const fetchVideos = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/videos`);
        setVideos(response.data);
      } catch (error) {
        console.error('Error fetching videos:', error);
        showToast('error', '', 'Failed to fetch videos.');
      }
  };
  
  return (
    <div className="admin-video-management">
      <h2>Video Management</h2>
      
      {/* Upload Form */}
      <form onSubmit={handleVideoUpload}>
        <div>
          <label>Title:</label>
          <input 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            required 
          />
        </div>
        
        <div>
          <label>Description:</label>
          <textarea 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            required 
          />
        </div>
        
        <div>
          <label>Video File:</label>
          <input 
            type="file" 
            accept="video/*" 
            onChange={(e) => setVideoFile(e.target.files[0])} 
            required 
          />
        </div>
        
        <div>
          <label>Thumbnail:</label>
          <input 
            type="file" 
            accept="image/*" 
            onChange={(e) => setThumbnail(e.target.files[0])} 
            required 
          />
        </div>
        
        <button type="submit" disabled={loading}>
          {loading ? 'Uploading...' : 'Upload Video'}
        </button>
      </form>

      {/* Video List */}
      <div className="video-list">
        <h3>Uploaded Videos</h3>
        {videos.map((video) => (
          <div key={video._id} className="video-item">
            <img src={video.thumbnailUrl} alt={video.title} />
            <div className="video-info">
              <h4>{video.title}</h4>
              <p>{video.description}</p>
            </div>
            <button 
              onClick={() => handleDeleteVideo(video._id)}
              className="delete-btn"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminVideoManagement;