const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Adjust path as needed

// Save playlists for the logged-in user
router.post('/save', async (req, res) => {
  const { allPlaylists } = req.body;
  const token = req.headers['x-access-token'];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // Use your JWT secret
    const userId = decoded.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.allPlaylists = allPlaylists;
    await user.save();

    res.json({ status: "ok", allPlaylists: user.allPlaylists });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/test', async (req, res) => {
  const user = await User.findOne(); // get any user
  if (!user) return res.status(404).json({ error: 'No user found' });
  user.allPlaylists = [{ _id: "1", playListName: "Test", videosInPlaylist: [] }];
  await user.save();
  res.json({ status: "ok", allPlaylists: user.allPlaylists });
});

module.exports = router;
