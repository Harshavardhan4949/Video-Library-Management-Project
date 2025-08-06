import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

function AdminDashboard() {
    const [videos, setVideos] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [videoFile, setVideoFile] = useState(null);
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/admin/login');
            return;
        }
        fetchVideos();
    }, [navigate]);

    const fetchVideos = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/videos', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setVideos(response.data);
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/admin/login');
            } else {
                setError('Failed to fetch videos');
                setTimeout(() => setError(''), 3000);
            }
        }
    };

    const handleFileChange = (e, type) => {
        const file = e.target.files[0];
        if (type === 'video') {
            if (file && file.type.startsWith('video/')) {
                setVideoFile(file);
                setError('');
            } else {
                setError('Please select a valid video file');
                setTimeout(() => setError(''), 3000);
            }
        } else if (type === 'thumbnail') {
            if (file && file.type.startsWith('image/')) {
                setThumbnailFile(file);
                setError('');
            } else {
                setError('Please select a valid image file for thumbnail');
                setTimeout(() => setError(''), 3000);
            }
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('video/')) {
            setVideoFile(file);
            setError('');
        } else {
            setError('Please drop a valid video file');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!videoFile || !title.trim() || !thumbnailFile) {
            setError('Please provide title, video file, and thumbnail');
            setTimeout(() => setError(''), 3000);
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            setError('Please login again');
            navigate('/admin/login');
            return;
        }

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('video', videoFile);
        formData.append('thumbnail', thumbnailFile);

        try {
            await axios.post('http://localhost:5000/api/videos/upload', formData, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });
            setSuccess('Video uploaded successfully!');
            setTimeout(() => setSuccess(''), 3000);
            setTitle('');
            setDescription('');
            setVideoFile(null);
            setThumbnailFile(null);
            fetchVideos();
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/admin/login');
            } else {
                setError(err.response?.data?.message || 'Failed to upload video');
                setTimeout(() => setError(''), 3000);
            }
        }
    };

    const handleDelete = async (videoId) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Please login again');
                navigate('/admin/login');
                return;
            }

            await axios.delete(`http://localhost:5000/api/videos/${videoId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setSuccess('Video deleted successfully!');
            setTimeout(() => setSuccess(''), 3000);
            fetchVideos();
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem('token');
                navigate('/admin/login');
            } else {
                setError('Failed to delete video');
                setTimeout(() => setError(''), 3000);
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/admin/login');
    };

    return (
        <div className="admin-dashboard">
            <div className="dashboard-container">
                <div className="dashboard-header">
                    <h1 className="gradient-text">Video Management Dashboard</h1>
                    <div className="gradient-line"></div>
                    <button onClick={handleLogout} className="logout-button">
                        Logout
                    </button>
                </div>

                <div className="dashboard-grid">
                    <div className="glass-card">
                        <h2>Upload New Video</h2>
                        <form onSubmit={handleSubmit} className="upload-form">
                            <input
                                type="text"
                                placeholder="Video Title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="form-input"
                                required
                            />
                            <textarea
                                placeholder="Video Description (optional)"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="form-input"
                                rows="3"
                            />
                            <div
                                className={`upload-area ${isDragging ? 'dragging' : ''}`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => document.getElementById('video-input').click()}
                            >
                                <p>Drag & drop your video here or click to browse</p>
                                {videoFile && <p>Selected: {videoFile.name}</p>}
                                <input
                                    type="file"
                                    id="video-input"
                                    accept="video/*"
                                    onChange={(e) => handleFileChange(e, 'video')}
                                    style={{ display: 'none' }}
                                    required
                                />
                            </div>
                            <div className="thumbnail-upload">
                                <p>Upload Thumbnail (Required)</p>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleFileChange(e, 'thumbnail')}
                                    className="form-input"
                                    required
                                />
                                {thumbnailFile && <p>Selected thumbnail: {thumbnailFile.name}</p>}
                            </div>
                            <button type="submit" className="gradient-button">
                                Upload Video
                            </button>
                        </form>
                    </div>

                    <div className="glass-card">
                        <h2>Manage Videos</h2>
                        <div className="video-grid">
                            {videos.map((video) => (
                                <div key={video._id} className="video-card">
                                    <div className="video-thumbnail">
                                        <img 
                                            src={`http://localhost:5000${video.thumbnailUrl}`} 
                                            alt={video.title}
                                        />
                                    </div>
                                    <div className="video-info">
                                        <h3 className="video-title">{video.title}</h3>
                                        {video.description && (
                                            <p className="video-description">{video.description}</p>
                                        )}
                                        <button
                                            onClick={() => handleDelete(video._id)}
                                            className="delete-button"
                                        >
                                            Delete Video
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {error && <div className="notification error">{error}</div>}
                {success && <div className="notification success">{success}</div>}
            </div>
        </div>
    );
}

export default AdminDashboard; 