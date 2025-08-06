import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import jwt_decode from 'jwt-decode';
import {
  Navbar,
  Toast,
  Home,
  Login,
  Signup,
  VideoListingPage,
  VideoPage,
  WatchLater,
  AllPlaylistPage,
  History,
  LikedVideos,
  usePlaylist,
  IndividualPlaylistPage
} from './index';
import { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLogin from './Components/AdminLogin';
import AdminDashboard from './Components/AdminDashboard';
import { SearchProvider } from './Context/search-context';
import { AllVideosProvider } from './Context/all-videos-context';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const isAdmin = token ? jwt_decode(token).isAdmin : false;
  
  if (!token || !isAdmin) {
    return <Navigate to="/admin/login" />;
  }
  
  return children;
};

function App() {
  const { allPlaylists, setAllPlaylists } = usePlaylist();
  const [user, setUser] = useState(null);

  window.YTConfig = {
    host: 'https://www.youtube.com'
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwt_decode(token);
        setUser(decoded);
      } catch (e) {
        // Invalid token, remove it
        localStorage.removeItem('token');
      }
    }
  }, []);

  useEffect(() => {
    let token = localStorage.getItem('token');

    if (token) {
      let user = jwt_decode(token);

      if (user) {
        (async () => {
          try {
            let updatedUserInfo = await axios.get(
              'https://videoztron-server.vercel.app/api/user',
              {
                headers: { 'x-access-token': localStorage.getItem('token') }
              }
            );

            if (updatedUserInfo.data.status === 'ok') {
              setAllPlaylists(updatedUserInfo.data.user.allPlaylists);
            }
          } catch (error) {
            console.error('Error fetching user data:', error);
          }
        })();
      }
    }
  }, []);

  return (
    <Router>
      <AllVideosProvider>
        <SearchProvider>
          <div className="App">
            <Navbar/>
            <Routes>
              <Route path="/"                 exact element={<Home/>} />
              <Route path="/login"                  element={<Login/>} />
              <Route path="/admin/login"            element={<AdminLogin />} />
              <Route path="/admin/dashboard"        element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />
              <Route path="/signup"                 element={<Signup/>} />
              <Route path="/explore"                element={<VideoListingPage/>} />
              <Route path="/video/:id"              element={<VideoPage/>}/>
              <Route path="/watch-later"            element={
                <PrivateRoute>
                  <WatchLater/>
                </PrivateRoute>
              } />
              <Route path="/liked-videos"           element={
                <PrivateRoute>
                  <LikedVideos/>
                </PrivateRoute>
              } />
              <Route path="/playlist"               element={
                <PrivateRoute>
                  <AllPlaylistPage/>
                </PrivateRoute>
              } />
              <Route path="/playlist/:playlistId"   element={
                <PrivateRoute>
                  <IndividualPlaylistPage/>
                </PrivateRoute>
              } />
              <Route path="/history"                element={
                <PrivateRoute>
                  <History/>
                </PrivateRoute>
              } />
              <Route path="/" element={<Navigate to="/admin/login" />} />
            </Routes>
            <Toast position="bottom-right"/>
          </div>
        </SearchProvider>
      </AllVideosProvider>
    </Router>
  );
}

export default App;