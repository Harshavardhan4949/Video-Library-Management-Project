import React, { useState } from "react";

export function SaveToPlaylistModal({ allPlaylists, onSave, onClose }) {
  const [selectedPlaylistId, setSelectedPlaylistId] = useState('');
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const handleSave = () => {
    if (newPlaylistName.trim()) {
      onSave({ type: 'new', name: newPlaylistName.trim() });
    } else if (selectedPlaylistId) {
      onSave({ type: 'existing', id: selectedPlaylistId });
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Save to Playlist</h3>
        <div>
          <strong>Existing Playlists:</strong>
          {allPlaylists.length === 0 && <div>No playlists yet.</div>}
          {allPlaylists.map(pl => (
            <div key={pl._id}>
              <label>
                <input
                  type="radio"
                  name="playlist"
                  value={pl._id}
                  checked={selectedPlaylistId === pl._id}
                  onChange={() => setSelectedPlaylistId(pl._id)}
                />
                {pl.playListName}
              </label>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <strong>Or create new:</strong>
          <input
            type="text"
            placeholder="New playlist name"
            value={newPlaylistName}
            onChange={e => setNewPlaylistName(e.target.value)}
            style={{ marginLeft: 8 }}
          />
        </div>
        <div style={{ marginTop: 16 }}>
          <button onClick={handleSave}>Add</button>
          <button onClick={onClose} style={{ marginLeft: 8 }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
