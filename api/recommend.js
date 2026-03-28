export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { itemName, liked, wish, mood } = req.body;

  if (!itemName || !liked || liked.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const prompt = `You are NextVibe, an expert media taste curator.

User just finished: "${itemName}"
Liked most: ${liked.join(", ")}
Wished it had more of: ${wish ? wish.join(", ") : "nothing specific"}
Mood for next: ${mood || "no preference"}

Give 4 outstanding recommendations.
- Strongly prioritize anime if the input is anime (like One Piece).
- If "Soundtrack/Music" or "Visuals/Cinematography" was selected, suggest similar artists, songs, or anime with great OST/animation.
- Make "Why it matches" insightful and specific.

Format each exactly like this:
**Title** (Anime / Series / Movie / Book / Album)
Why it matches: [insightful short reason]
Where to find: [Crunchyroll, Netflix, Spotify, etc.]

Be creative, accurate, and high-quality.`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.75,
        max_tokens: 1000
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Groq API error");
    }

    const aiText = data.choices[0].message.content;
    res.status(200).json({ recommendations: aiText });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to get recommendations. " + error.message });
  }
}
