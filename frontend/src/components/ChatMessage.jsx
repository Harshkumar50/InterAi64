export default function ChatMessage({ role, content }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-lg sm:max-w-[80%] ${
          isUser
            ? "rounded-br-md bg-primary-600 text-white"
            : "rounded-bl-md bg-slate-800/90 text-slate-50"
        }`}
      >
        <p className="whitespace-pre-wrap leading-relaxed">{content}</p>
      </div>
    </div>
  );
}

