import { IoSend } from "react-icons/io5";
import { useState, useEffect, useRef } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  async function query(text) {
    const apiUrl = import.meta.env.VITE_API_URL;
    const apiKey = import.meta.env.VITE_API_KEY;

    if (!apiUrl || !apiKey) {
      throw new Error(
        "VITE_API_URL e VITE_API_KEY devem estar definidos no .env",
      );
    }

    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: text,
          },
        ],
        model: "openai/gpt-oss-120b:groq",
      }),
    });

    if (!response.ok) {
      const textBody = await response.text();
      throw new Error(`Erro ${response.status}: ${textBody}`);
    }

    const result = await response.json();
    return result;
  }

  async function sendMessage() {
    const texto = message.trim();
    if (!texto) return;

    setMessages((prev) => [...prev, { text: texto, sender: "user" }]);
    setMessage("");

    try {
      const data = await query(texto);
      const botText =
        data?.choices?.[0]?.message?.content ||
        data?.output?.[0]?.content?.[0]?.text ||
        "Desculpe, não entendi sua pergunta.";

      setMessages((prev) => [...prev, { text: botText, sender: "bot" }]);
    } catch (error) {
      console.error("Erro na chamada API:", error);
      setMessages((prev) => [
        ...prev,
        { text: "Erro ao obter resposta. Tente novamente.", sender: "bot" },
      ]);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="flex flex-col bg-white w-full min-h-screen items-center gap-4">
      <header className="max-w-3xl w-full flex items-center justify-center rounded-lg text-center p-2 shadow-md mt-2.5 bg-white">
        <h1 className="text-2xl text-[#3c4043] font-bold ">
          Respostas Certas Aqui
        </h1>
      </header>

      <main className="bg-transparent flex flex-col items-center justify-center w-full p-4 max-h-screen">
        <div className="w-full flex flex-1 h-full bg-transparent justify-between max-w-2xl">
          <div className="w-full max-h-screen h-[400px] bg-transparent shadow-2xl rounded-lg p-3 flex flex-col gap-2 mb-2 overflow-y-auto">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`max-w-[80%] px-3 py-2 rounded-lg text-white text-sm leading-relaxed wrap-break-word ${
                  msg.sender === "user"
                    ? "self-end bg-blue-600 rounded-tr-none"
                    : "self-start bg-gray-500 rounded-tl-none"
                }`}
              >
                {msg.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
        <div className="w-full flex h-11 rounded-lg shadow-md items-center justify-between p-4 max-w-2xl bg-white">
          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="pergunte alguma coisa..."
            className="flex-1 p-2 text-lg focus:outline-none border-none"
          />
          <button
            onClick={sendMessage}
            className="w-13 p-3 flex items-center justify-center bg-gray-200 rounded-lg shadow-md cursor-pointer transition-all hover:bg-gray-300"
          >
            <IoSend />
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;
