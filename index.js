// Import dependencies
import express from "express";
import axios from "axios";

const app = express();
const port = 3000;

// Middleware
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");

// Mood options — each maps to a Deezer search query
const moods = {
  chill:   { label: "Chill",   emoji: "😌", query: "chill vibes" },
  hype:    { label: "Hype",    emoji: "⚡", query: "hype workout" },
  focused: { label: "Focused", emoji: "🎯", query: "deep focus study" },
  worship: { label: "Worship", emoji: "🙏", query: "worship praise gospel" },
};

// Home page — show mood picker
app.get("/", (req, res) => {
  res.render("index.ejs", {
    moods,
    playlists: null,
    selectedMood: null,
    error: null,
  });
});

// POST — user picks a mood, fetch matching playlists from Deezer
app.post("/playlist", async (req, res) => {
  const moodKey = req.body.mood;
  const mood = moods[moodKey];

  // Guard against invalid mood
  if (!mood) {
    return res.render("index.ejs", {
      moods,
      playlists: null,
      selectedMood: null,
      error: "Invalid mood selected.",
    });
  }

  try {
    // Deezer needs no token — just hit the endpoint directly
    const response = await axios.get("https://api.deezer.com/search/playlist", {
      params: { q: mood.query },
    });

    // Map only the fields we need for the template
    const playlists = response.data.data.slice(0, 6).map((p) => ({
      name:   p.title,
      image:  p.picture_medium,
      owner:  p.user.name,
      tracks: p.nb_tracks,
      url:    p.link,
    }));

    res.render("index.ejs", {
      moods,
      playlists,
      selectedMood: mood,
      error: null,
    });

  } catch (error) {
    // Log full error for debugging
    console.log(error.response?.data || error.message);
    res.render("index.ejs", {
      moods,
      playlists: null,
      selectedMood: null,
      error: "Could not fetch playlists. Try again.",
    });
  }
});

app.listen(port, () => console.log(`Running on http://localhost:${port}`));