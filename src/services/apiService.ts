export async function testBackendConnection() {
  try {
    const response = await fetch("/api/health");
    if (!response.ok) throw new Error("Backend unreachable");
    return await response.json();
  } catch (error) {
    console.error("Backend health check failed:", error);
    throw error;
  }
}

export async function sendChatMessage(message: string) {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });
    if (!response.ok) throw new Error("Chat API failed");
    return await response.json();
  } catch (error) {
    console.error("Chat API call failed:", error);
    throw error;
  }
}
