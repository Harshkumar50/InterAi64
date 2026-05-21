export default function ChatInput({ value, onChange, onSubmit, disabled }) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <div className="border-t border-slate-800/80 bg-slate-900/50 p-3 sm:p-4">
      <div className="flex gap-3">
        <textarea
          rows={2}
          className="input-field chat-scrollbar max-h-32 flex-1 resize-none rounded-xl text-sm"
          placeholder={
            disabled ? "Waiting for AI response..." : "Type your answer and press Enter to send..."
          }
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled || !value.trim()}
          className="btn-primary self-end rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          Send
        </button>
      </div>
    </div>
  );
}

