import React, { useEffect, useState, useRef } from 'react';
import './Navbar.css';
import { Link, useNavigate, useLocation } from "react-router-dom";
import jwt_decode from "jwt-decode";
import { 
    useUserLogin, 
    useToast,
    useWatchLater,
    useLikedVideos,
    usePlaylist,
    useHistory,
} from "../../index";
import { AiOutlineBell, AiOutlineSearch } from "react-icons/ai";
import { FaUserCircle } from "react-icons/fa";
import { useSearch } from "../../Context/search-context";
import axios from "axios";

function Navbar() {
    const { dispatchWatchLaterList } = useWatchLater();
    const { dispatchLikedVideosList } = useLikedVideos();
    const { allPlaylists, setAllPlaylists } = usePlaylist();
    const { setUserHistoryList } = useHistory();
    const { setUserLoggedIn } = useUserLogin(false);
    const { showToast } = useToast();
    const { searchTerm, setSearchTerm } = useSearch();
    const navigate = useNavigate();
    const location = useLocation();
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if(token) {
            const user = jwt_decode(token);
            if(!user) {
                localStorage.removeItem('token');
                setUserLoggedIn(false);
            } else {
                setUserLoggedIn(true);
            }
        }
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (location.pathname !== "/" && location.pathname !== "/explore") {
            navigate('/explore');
        }
    };

    function logoutUser() {
        localStorage.removeItem('token');
        setUserLoggedIn(false);
        localStorage.clear();
        dispatchLikedVideosList({type: "UPDATE_LIKED_VIDEOS_LIST", payload: []});
        dispatchWatchLaterList({type: "UPDATE_WATCH_LATER_LIST", payload: []});
        setAllPlaylists([]);
        setUserHistoryList([]);
        showToast("success", "", "Logged out successfully");
        navigate("/login");
    }
    
    return (
        <div className="top-bar">
            <div className="left-topbar-container">
                <Link to="/">
                    <h2 className="top-bar-brand-name">Videoztron</h2>
                </Link>
                <form onSubmit={handleSearch} className="search-bar">
                    <input 
                        className="search-bar-input" 
                        placeholder="Search videos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button 
                        id="search-bar-btn" 
                        type="submit"
                        aria-label="Search"
                    >
                        <AiOutlineSearch className="search-icon" />
                    </button>
                </form>
            </div>
            <div className="right-topbar-container">
                <Link to="/">
                    <button className="icon-btn">
                        <AiOutlineBell className="notification-icon"/>
                    </button>
                </Link>
                <a
                    href="http://localhost:3000/admin/login"
                    className="admin-login-btn"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Admin Login
                </a>
                <div
                    className="profile-dropdown"
                    ref={dropdownRef}
                >
                    <FaUserCircle 
                        className="profile-icon" 
                        size={32}
                        onClick={() => setShowDropdown(prev => !prev)}
                        style={{ cursor: "pointer" }}
                    />
                    {showDropdown && (
                        <div className="dropdown-menu">
                            <button 
                                onClick={() => {
                                    navigate("/liked-videos");
                                    setShowDropdown(false);
                                }} 
                                className="dropdown-item"
                            >
                                Liked Videos
                            </button>
                            <button 
                                onClick={() => {
                                    navigate("/watch-later");
                                    setShowDropdown(false);
                                }} 
                                className="dropdown-item"
                            >
                                Watch Later
                            </button>
                            <button 
                                onClick={() => {
                                    navigate("/playlist");
                                    setShowDropdown(false);
                                }} 
                                className="dropdown-item"
                            >
                                Playlist
                            </button>
                            <button 
                                onClick={() => {
                                    logoutUser();
                                    setShowDropdown(false);
                                }} 
                                className="dropdown-item logout"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export { Navbar };