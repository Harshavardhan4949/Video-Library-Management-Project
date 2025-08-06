import React, { useEffect, useState } from 'react'
import axios from "axios"
import jwt_decode from "jwt-decode"
import { Link, useLocation } from "react-router-dom"
import Lottie from "react-lottie"
import './Home.css'
import {
  Sidebar, 
  VideoCard, 
  Footer,
  useTrendingVideos,
  useAllVideos
} from '../../index'
import sherlock from '../../Assets/images/sherlock4.jpg'
import LoadingLottie from "../../Assets/lottie/loading-0.json"
import { useSearch } from '../../Context/search-context';

// Set the default base URL for Axios
axios.defaults.baseURL = process.env.REACT_APP_API_BASE_URL;

function Home() {
  const { trendingVideosList } = useTrendingVideos()
  const [uploadedVideos, setUploadedVideos] = useState([])
  const { searchTerm } = useSearch();
  const [filteredUploadedVideos, setFilteredUploadedVideos] = useState([]);
  const [filteredTrendingVideos, setFilteredTrendingVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadingObj = {
    loop: true,
    autoplay: true,
    animationData: LoadingLottie,
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice'
    }
  }

  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Fetch uploaded videos
  useEffect(() => {
    const fetchUploadedVideos = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get('/api/videos');
        if (response.data) {
          const videos = response.data.map(video => ({
            ...video,
            thumbnail: video.thumbnailUrl ? 
              `http://localhost:5000${video.thumbnailUrl}` : 
              'https://via.placeholder.com/300x200'
          }));
          setUploadedVideos(videos);
          setFilteredUploadedVideos(videos);
        }
      } catch (error) {
        console.error("Error fetching uploaded videos:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUploadedVideos();
  }, []);

  // Filter videos based on search term (both trending and uploaded)
  useEffect(() => {
    const normalize = str => (str || '').toString().trim().replace(/\s+/g, ' ').toLowerCase();
    const query = normalize(searchTerm);

    if (!query) {
      setFilteredUploadedVideos(uploadedVideos);
      setFilteredTrendingVideos(trendingVideosList);
    } else {
      setFilteredUploadedVideos(
        uploadedVideos.filter(video =>
          normalize(video.title).includes(query) ||
          normalize(video.description).includes(query)
        )
      );
      setFilteredTrendingVideos(
        trendingVideosList.filter(video =>
          normalize(video.title).includes(query) ||
          normalize(video.description).includes(query)
        )
      );
    }
  }, [searchTerm, uploadedVideos, trendingVideosList]);

  const covervideo = {
    "_id": "62430b3be22ce0735254b2a5",
    "videoSrcUrl": "https://www.youtube.com/watch?v=5z32qzSqtXY",
    "title": "Sherlock plays the violin for the Eurus (Sherlok 4: The final problem)",
    "owner": "Mystery Strings",
    "thumbnail": "https://img.youtube.com/vi/5z32qzSqtXY/0.jpg",
    "description": "",
    "views": 1582160,
    "noOfLikes": 29000,
    "noOfDislikes": 2410,
    "comments": [],
    "__v": 0,
    "category": "crime"
  }

  return (
    <div className='page-container'>
      <Sidebar/>
      <div className='home-page-container'>
        
        <div className='home-page-cover-container'>
          <img className="home-page-cover-img" src={sherlock} alt="sherlock shot"></img>
          <div className='home-page-cover-description'>
            <h3>Best Detective show</h3>
            <p>Watch Sherlock Final Problem scene</p>
            <Link to={"/video/62430b3be22ce0735254b2a5"} state={{videoDetails:covervideo}}>
              <button className="solid-secondary-btn red-solid-btn">
                Watch Now
              </button>
            </Link>
          </div>
        </div>

        {/* Search feedback */}
        {searchTerm && (
          <div className="search-feedback">
            Showing results for: <strong>"{searchTerm}"</strong>
          </div>
        )}

        {/* Trending Videos Section */}
        <h2 className='homepage-trending-heading'>Trending Videos</h2>
        {
          trendingVideosList.length === 0 ? (
            <Lottie options={loadingObj}
              height={380}
              style={{ margin: "auto"}}
              isStopped={false}
              isPaused={false}
            />
          ) : (
            <>
              {searchTerm && filteredTrendingVideos.length === 0 ? (
                <div className="no-results-message">
                  No trending videos match your search.
                </div>
              ) : (
                <div className='videos-container'>
                  {(searchTerm ? filteredTrendingVideos : trendingVideosList).map((video, index) => (
                    <VideoCard key={index} video={video}/>
                  ))}
                </div>
              )}
            </>
          )
        }

        {/* Uploaded Videos Section */}
        <h2 className='homepage-trending-heading'>Newly Uploaded Videos</h2>
        {isLoading ? (
          <Lottie options={loadingObj}
            height={380}
            style={{ margin: "auto"}}
            isStopped={false}
            isPaused={false}
          />
        ) : filteredUploadedVideos.length === 0 ? (
          <div className="no-results-message">
            {searchTerm ? "No uploaded videos match your search." : "No videos available yet."}
          </div>
        ) : (
          <div className='videos-container'>
            {filteredUploadedVideos.map((video) => (
              <VideoCard key={video._id} video={video}/>
            ))}
          </div>
        )}

        <Link to="/explore">
          <button className="solid-secondary-btn red-solid-btn explore-btn">
            Explore all
          </button>
        </Link>

        <Footer/>
      </div>
    </div>
  )
}

export { Home };