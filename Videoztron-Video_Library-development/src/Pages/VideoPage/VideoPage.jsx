import React, { useState, useEffect } from 'react'
import { Link, useLocation, useParams, useNavigate } from "react-router-dom"
import axios from "axios"
import jwt_decode from "jwt-decode"
import { VideoCard } from '../../Components/VideoCard/VideoCard'
import { 
    AiFillLike,
    AiOutlineLike,
    AiFillDislike,
    AiOutlineDislike 
} from "react-icons/ai"
import {
    MdAccessTime,
    MdPlaylistAdd
} from "react-icons/md"
import './VideoPage.css'
import {
    RecommendationCard,
    AddToPlaylistModal,
    useTrendingVideos,
    useLikedVideos,
    useDislikedVideos,
    useWatchLater,
    useToast,
    useHistory,
    usePlaylist
} from '../../index'
import { createContext, useContext } from "react";
import { RentVideoModal } from '../../Components/RentVideoModal/RentVideoModal';
import { SaveToPlaylistModal } from '../../Components/SaveToPlaylistModal/SaveToPlaylistModal';

const SearchContext = createContext();

export function useSearch() {
  return useContext(SearchContext);
}

export function SearchProvider({ children }) {
  const [searchQuery, setSearchQuery] = useState("");
  return (
    <SearchContext.Provider value={{ searchQuery, setSearchQuery }}>
      {children}
    </SearchContext.Provider>
  );
}

function VideoPage() {
    // All state declarations must come before any conditional returns
    const [videoError, setVideoError] = useState(false)
    const [videoLikedStatus, setVideoLikedStatus] = useState("neutral")
    const [isVideoPresentInWatchLater, setIsVideoPresentInWatchLater] = useState(false)
    const [showPlaylistModal, setShowPlaylistModal] = useState(false)
    const [videoDetails, setVideoDetails] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [recommended, setRecommended] = useState([])
    const [showRentModal, setShowRentModal] = useState(false);
    const [hasPaid, setHasPaid] = useState(false);
    const [paymentBill, setPaymentBill] = useState(null);

    const { dislikedVideosList, dispatchDislikedVideosList } = useDislikedVideos()
    const { likedVideosList, dispatchLikedVideosList } = useLikedVideos()
    const { watchLaterList, dispatchWatchLaterList } = useWatchLater()
    const { showToast } = useToast()
    const { userHistoryList, setUserHistoryList } = useHistory()
    const { trendingVideosList } = useTrendingVideos()
    const { allPlaylists, setAllPlaylists } = usePlaylist()

    const navigate = useNavigate()
    const { pathname, state } = useLocation();
    const { videoId } = useParams();

    // Set default base URL for axios
    axios.defaults.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

    // All useEffects must come before any conditional returns
    useEffect(() => {
        const initializeVideo = async () => {
            try {
                setIsLoading(true);
                let videoData;

                if (state?.videoDetails) {
                    videoData = state.videoDetails;
                } else if (videoId) {
                    const response = await axios.get(`http://localhost:5000/api/videos/${videoId}`);
                    videoData = response.data;
                }

                if (videoData) {
                    // Ensure videoUrl is properly set
                    if (!videoData.videoUrl && videoData.videoSrcUrl) {
                        videoData.videoUrl = videoData.videoSrcUrl;
                    }
                    
                    // If it's a local video, ensure the URL is properly formatted
                    if (videoData.videoUrl && !videoData.videoUrl.includes('youtube.com')) {
                        videoData.videoUrl = videoData.videoUrl.startsWith('/')
                            ? videoData.videoUrl
                            : `/${videoData.videoUrl}`;
                    }

                    setVideoDetails(videoData);
                    setVideoError(false);
                } else {
                    setVideoError(true);
                }
            } catch (error) {
                console.error('Error loading video:', error);
                setVideoError(true);
            } finally {
                setIsLoading(false);
            }
        };

        initializeVideo();
    }, [videoId, state]);

    useEffect(() => {
        if (!videoDetails) return;

        const watchLaterIndex = watchLaterList.findIndex(video => 
            video._id === videoDetails._id
        );
        setIsVideoPresentInWatchLater(watchLaterIndex !== -1);

        const likedVideoIndex = likedVideosList.findIndex(video => 
            video._id === videoDetails._id
        );

        if (likedVideoIndex !== -1) {
            setVideoLikedStatus("liked");
        } else {
            const dislikedVideoIndex = dislikedVideosList.findIndex(video => 
                video._id === videoDetails._id
            );
            setVideoLikedStatus(dislikedVideoIndex !== -1 ? "disliked" : "neutral");
        }
    }, [videoDetails, watchLaterList, likedVideosList, dislikedVideosList]);

    useEffect(() => {
        if (!videoDetails) return;

        const addToHistory = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;
            try {
                const response = await axios.patch(
                    "https://videoztron-server.vercel.app/api/history",
                    { video: videoDetails },
                    { headers: { 'x-access-token': token } }
                );
                if (response.data.status === "ok") {
                    setUserHistoryList(response.data.user.history);
                }
            } catch (err) {
                console.error("Failed to add video to history:", err);
            }
        };

        addToHistory();
    }, [videoDetails]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    // Fetch recommended videos from both APIs
    useEffect(() => {
        const fetchRecommended = async () => {
            try {
                const [localRes, remoteRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/videos'),
                    axios.get('https://videoztron-server.vercel.app/api/home/allVideos')
                ]);
                const localVideos = (localRes.data || []).map(v => ({
                    _id: v._id,
                    title: v.title,
                    videoUrl: v.videoUrl,
                    thumbnail: v.thumbnailUrl ? `http://localhost:5000${v.thumbnailUrl}` : '',
                    description: v.description,
                    views: v.views || 0,
                }));
                const remoteVideos = (remoteRes.data.allvideos || []).map(v => ({
                    _id: v._id,
                    title: v.title,
                    videoUrl: v.videoSrcUrl,
                    thumbnail: v.thumbnail,
                    description: v.description,
                    views: v.views || 0,
                }));
                // Exclude the current video
                let allVideos = [...localVideos, ...remoteVideos].filter(
                    v => v._id !== videoDetails?._id
                );

                // Filter by description size similarity
                const currentDescLength = (videoDetails.description || '').length;
                const THRESHOLD = 100; // Looser threshold

                let filteredVideos = allVideos.filter(v => 
                    Math.abs((v.description || '').length - currentDescLength) <= THRESHOLD
                );

                console.log('Current video description length:', currentDescLength);
                console.log('All videos description lengths:', allVideos.map(v => (v.description || '').length));
                console.log('Filtered videos:', filteredVideos);

                if (filteredVideos.length === 0) { 
                    // Fallback: show all except current
                    filteredVideos = allVideos;
                }

                setRecommended(filteredVideos);
            } catch (err) {
                console.error('Error fetching recommended videos:', err);
            }
        };
        if (videoDetails?._id) fetchRecommended();
    }, [videoDetails?._id]);

    // Loading state
    if (isLoading) {
        return (
            <div className='video-page-container'>
                <div className='video-content-container'>
                    <div className='video-container' style={{ 
                        display: 'flex', 
                        justifyContent: 'center', 
                        alignItems: 'center',
                        minHeight: '400px',
                        backgroundColor: '#000'
                    }}>
                        <div style={{ color: 'white' }}>Loading video...</div>
                    </div>
                </div>
            </div>
        );
    }

    // Error state
    if (videoError || !videoDetails) {
        return (
            <div className='video-page-container'>
                <div className='video-content-container'>
                    <div className='video-container' style={{ 
                        display: 'flex', 
                        justifyContent: 'center', 
                        alignItems: 'center',
                        minHeight: '400px',
                        backgroundColor: '#000'
                    }}>
                        <div style={{ color: 'white' }}>Error loading video</div>
                    </div>
                </div>
            </div>
        );
    }

    const renderVideo = () => {
        if (!videoDetails || !videoDetails.videoUrl) {
            return <div style={{ color: 'white' }}>Video not available</div>;
        }

        // Check if it's a YouTube video
        if (videoDetails.videoUrl.includes('youtube.com')) {
            const videoCode = videoDetails.videoUrl.split("v=")[1]?.split("&")[0];
            return (
                <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${videoCode}`}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                    title={videoDetails.title}
                ></iframe>
            );
        }

        // For local videos
        const fullVideoUrl = `http://localhost:5000${videoDetails.videoUrl}`;
        console.log('Playing video from:', fullVideoUrl); // Debug log

        return (
            <video 
                controls 
                autoPlay
                className="video-player"
                style={{ width: '100%', height: '100%', maxHeight: '70vh' }}
                onError={(e) => {
                    console.error('Video Error:', e);
                    setVideoError(true);
                }}
            >
                <source src={fullVideoUrl} type="video/mp4" />
                Your browser does not support the video tag.
            </video>
        );
    };

    // Format views
    const views = videoDetails.views || 0;
    const videoViews = views > 1000000 
        ? `${(views/1000000).toFixed(1)}M` 
        : views > 1000 
            ? `${(views/1000).toFixed(1)}K` 
            : views.toString();

    const handlePaymentSuccess = (paymentIntent) => {
        setHasPaid(true);
        setPaymentBill(paymentIntent);
        setShowRentModal(false);
    };

    const handleLike = async () => {
        // Call your backend or context logic to like the video
        // Example: PATCH to liked videos endpoint
        await axios.patch("https://videoztron-server.vercel.app/api/likedvideos", { video: videoDetails }, {
            headers: { 'x-access-token': localStorage.getItem('token') }
        });
        // Optionally update context
        dispatchLikedVideosList({ type: "ADD_LIKED_VIDEO", payload: videoDetails });
        showToast("success", "", "Video added to Liked Videos");
    };

    const handleDislike = async () => {
        // Similar logic for dislike
        await axios.patch("https://videoztron-server.vercel.app/api/dislikedvideos", { video: videoDetails }, {
            headers: { 'x-access-token': localStorage.getItem('token') }
        });
        dispatchDislikedVideosList({ type: "ADD_DISLIKED_VIDEO", payload: videoDetails });
        showToast("success", "", "Video added to Disliked Videos");
    };

    const handleWatchLater = async () => {
        await axios.patch("https://videoztron-server.vercel.app/api/watchlater", { video: videoDetails }, {
            headers: { 'x-access-token': localStorage.getItem('token') }
        });
        dispatchWatchLaterList({ type: "ADD_WATCH_LATER_VIDEO", payload: videoDetails });
        showToast("success", "", "Video added to Watch Later");
    };

    const savePlaylistsToBackend = async (updatedPlaylists) => {
        try {
            await axios.post(
                "http://localhost:5000/api/playlist/save",
                { allPlaylists: updatedPlaylists },
                { headers: { 'x-access-token': localStorage.getItem('token') } }
            );
        } catch (err) {
            showToast("error", "", "Failed to save playlists to backend");
            console.error("Failed to save playlists:", err);
        }
    };

    const handleSavePlaylist = ({ type, id, name }) => {
        const updatedPlaylists = [...allPlaylists];

        if (type === 'existing') {
            // Add to existing playlist
            const playlist = updatedPlaylists.find(pl => pl._id === id);
            if (playlist && !playlist.videosInPlaylist.some(v => v._id === videoDetails._id)) {
                playlist.videosInPlaylist.push(videoDetails);
                showToast("success", "", `Added to playlist "${playlist.playListName}"`);
            } else {
                showToast("info", "", "Video already in this playlist");
            }
        } else if (type === 'new') {
            // Create new playlist
            const newPlaylist = {
                _id: Date.now().toString(),
                playListName: name,
                videosInPlaylist: [videoDetails]
            };
            updatedPlaylists.push(newPlaylist);
            showToast("success", "", `Created playlist "${name}" and added video`);
        }

        setAllPlaylists(updatedPlaylists);
        savePlaylistsToBackend(updatedPlaylists);
        setShowPlaylistModal(false);
    };

    return (
        <div className='video-page-container'>
            <div className='video-content-container'>
                <div className='video-container' style={{ position: 'relative', width: '100%', backgroundColor: '#000', paddingTop: '56.25%' }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                        {renderVideo()}
                    </div>
                </div>

                {/* --- ACTION BUTTONS START --- */}
                <div className="video-actions" style={{ display: 'flex', gap: '16px', margin: '24px 0' }}>
                    <button onClick={handleLike} className="action-btn">
                        {videoLikedStatus === "liked" ? "👍 Liked" : "👍 Like"}
                    </button>
                    <button onClick={handleDislike} className="action-btn">
                        {videoLikedStatus === "disliked" ? "👎 Disliked" : "👎 Dislike"}
                    </button>
                    <button onClick={handleWatchLater} className="action-btn">
                        {isVideoPresentInWatchLater ? "✔️ In Watch Later" : "⏰ Watch Later"}
                    </button>
                    {!hasPaid && (
                        <button onClick={() => setShowRentModal(true)} className="rent-video-btn">
                            Rent Video
                        </button>
                    )}
                </div>
                {showRentModal && (
                    <RentVideoModal
                        videoId={videoDetails._id}
                        onSuccess={handlePaymentSuccess}
                    />
                )}
                {/* --- ACTION BUTTONS END --- */}

                {hasPaid && paymentBill && (
                    <div>
                        <h3>Payment Successful!</h3>
                        <p>Amount: ${(paymentBill.amount / 100).toFixed(2)}</p>
                        <p>Payment ID: {paymentBill.id}</p>
                        <p>Status: {paymentBill.status}</p>
                    </div>
                )}
                {videoDetails && (
                    <div className='video-details'>
                        <h2>{videoDetails.title}</h2>
                        <p>{videoViews} views</p>
                        <p>{videoDetails.description}</p>
                    </div>
                )}
            </div>
            <div className="video-recommendation-container">
                <h3>Recommended Videos</h3>
                {recommended.length === 0 && <div>No recommendations available.</div>}
                <div className="recommended-videos-list">
                    {recommended.map(video => (
                        <VideoCard
                            key={video._id}
                            video={video}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export { VideoPage };