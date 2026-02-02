export async function saveSession(data) {
  const response = await fetch(
    "https://2djlb8qox5.execute-api.us-east-1.amazonaws.com/prod/save-session",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    }
  );

  if (!response.ok) {
    throw new Error("Failed to save session");
  }

  return response.json();
}
