async function getEmbedding(text) {
    const res = await fetch("https://api.openai.com/v1/embeddings", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            input: text,
            model: "text-embedding-ada-002"
        })
    });

    const data = await res.json();
    let result = null
    if (data.data) {
        result = data.data[0].embedding;
    } else {
        result = data.error;    
    }
    return result
}

module.exports = { getEmbedding };
