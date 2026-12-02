"use client";

import { FormEvent, useState, useSyncExternalStore } from "react";

type Word = {
  label: string;
  icon: string;
  color: string;
};

const categories: Record<string, Word[]> = {
  Essentials: [
    { label: "I want", icon: "☝", color: "coral" },
    { label: "I need", icon: "💛", color: "sun" },
    { label: "More", icon: "＋", color: "mint" },
    { label: "All done", icon: "✓", color: "sky" },
    { label: "Help", icon: "👐", color: "lavender" },
    { label: "Please", icon: "🤲", color: "peach" },
  ],
  People: [
    { label: "Mom", icon: "👩", color: "coral" },
    { label: "Dad", icon: "👨", color: "sky" },
    { label: "Brother", icon: "🧑", color: "mint" },
    { label: "Friend", icon: "🫶", color: "sun" },
    { label: "Teacher", icon: "🧑‍🏫", color: "lavender" },
    { label: "Me", icon: "🙂", color: "peach" },
  ],
  Feelings: [
    { label: "Happy", icon: "😊", color: "sun" },
    { label: "Sad", icon: "😔", color: "sky" },
    { label: "Tired", icon: "😴", color: "lavender" },
    { label: "Excited", icon: "🤩", color: "coral" },
    { label: "Sick", icon: "🤒", color: "mint" },
    { label: "Scared", icon: "😟", color: "peach" },
  ],
  Activities: [
    { label: "Eat", icon: "🍎", color: "coral" },
    { label: "Drink", icon: "🥤", color: "sky" },
    { label: "Play", icon: "🎨", color: "sun" },
    { label: "Outside", icon: "🌳", color: "mint" },
    { label: "Music", icon: "🎵", color: "lavender" },
    { label: "Sleep", icon: "🛏", color: "peach" },
  ],
};

const categoryNames = Object.keys(categories);
const customSymbols = ["＋", "❤️", "🏠", "🚗", "💧", "🍽️", "🧸", "📱", "🚻", "⭐"];
const customColors = ["coral", "sun", "mint", "sky", "lavender", "peach"];
const customWordsStorageKey = "web-aac-custom-words";
const customWordsEvent = "web-aac-custom-words-change";

function subscribeToCustomWords(onStoreChange: () => void) {
  window.addEventListener(customWordsEvent, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(customWordsEvent, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getCustomWordsSnapshot() {
  try {
    return window.localStorage.getItem(customWordsStorageKey) ?? "[]";
  } catch {
    return "[]";
  }
}

function parseCustomWords(snapshot: string): Word[] {
  try {
    const words: unknown = JSON.parse(snapshot);
    if (!Array.isArray(words)) return [];
    return words.filter((word): word is Word =>
      typeof word?.label === "string" && typeof word?.icon === "string" && customColors.includes(word?.color),
    );
  } catch {
    return [];
  }
}

function saveCustomWords(words: Word[]) {
  window.localStorage.setItem(customWordsStorageKey, JSON.stringify(words));
  window.dispatchEvent(new Event(customWordsEvent));
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState(categoryNames[0]);
  const [phrase, setPhrase] = useState<Word[]>([]);
  const [lastSpoken, setLastSpoken] = useState("Ready to speak");
  const customWordsSnapshot = useSyncExternalStore(
    subscribeToCustomWords,
    getCustomWordsSnapshot,
    () => "[]",
  );
  const customWords = parseCustomWords(customWordsSnapshot);
  const [customLabel, setCustomLabel] = useState("");
  const [customIcon, setCustomIcon] = useState(customSymbols[0]);
  const [customColor, setCustomColor] = useState(customColors[2]);

  function speak(text: string) {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
    setLastSpoken(text);
  }

  function addWord(word: Word) {
    setPhrase((current) => [...current, word]);
    speak(word.label);
  }

  function speakPhrase() {
    if (phrase.length === 0) return;
    speak(phrase.map((word) => word.label).join(" "));
  }

  function addCustomWord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const label = customLabel.trim();
    if (!label) return;
    saveCustomWords([...customWords, { label, icon: customIcon, color: customColor }]);
    setCustomLabel("");
    setActiveCategory("Custom");
  }

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Web AAC</span>
      </header>

      <section className="phrase-panel" aria-label="Your phrase">
        <div className="phrase-heading"><span>Your phrase</span><span className="phrase-count">{phrase.length} {phrase.length === 1 ? "word" : "words"}</span></div>
        <div className="phrase-tray">
          {phrase.length === 0 ? <span className="phrase-placeholder">Your words will appear here...</span> : phrase.map((word, index) => <span className="phrase-word" key={`${word.label}-${index}`}>{word.label}</span>)}
        </div>
        <div className="phrase-actions">
          <span className="spoken-status"><span className="sound-wave">)))</span> {lastSpoken}</span>
          <div className="action-buttons">
            <button className="secondary-button" onClick={() => setPhrase([])} disabled={phrase.length === 0}>Clear</button>
            <button className="speak-button" onClick={speakPhrase} disabled={phrase.length === 0}><span>▶</span> Speak phrase</button>
          </div>
        </div>
      </section>

      <section className="board-section" aria-label="Word categories">
        <form className="custom-word-form" onSubmit={addCustomWord}>
          <label className="custom-field">
            <span>Add a word</span>
            <input maxLength={40} onChange={(event) => setCustomLabel(event.target.value)} placeholder="Type a word or short phrase" value={customLabel} />
          </label>
          <label className="custom-field custom-symbol-field">
            <span>Symbol</span>
            <select aria-label="Symbol" onChange={(event) => setCustomIcon(event.target.value)} value={customIcon}>
              {customSymbols.map((symbol) => <option key={symbol} value={symbol}>{symbol}</option>)}
            </select>
          </label>
          <label className="custom-field custom-color-field">
            <span>Color</span>
            <select aria-label="Color" onChange={(event) => setCustomColor(event.target.value)} value={customColor}>
              {customColors.map((color) => <option key={color} value={color}>{color[0].toUpperCase() + color.slice(1)}</option>)}
            </select>
          </label>
          <button className="add-word-button" disabled={!customLabel.trim()} type="submit">Add</button>
        </form>
        <nav className="category-tabs" aria-label="Word categories">
          {[...categoryNames, "Custom"].map((category) => <button className={activeCategory === category ? "category-tab active" : "category-tab"} key={category} onClick={() => setActiveCategory(category)}>{category}</button>)}
        </nav>
        <div className="word-grid">
          {activeCategory === "Custom" && customWords.length === 0 && <p className="empty-custom-state">No custom words yet.</p>}
          {activeCategory === "Custom" && customWords.map((word, index) => (
            <div className={`custom-word-card ${word.color}`} key={`${word.label}-${index}`}>
              <button className="custom-word-choice" onClick={() => addWord(word)} type="button">
                <span className="word-icon">{word.icon}</span><span>{word.label}</span><span className="card-sound">)))</span>
              </button>
              <button aria-label={`Remove ${word.label}`} className="remove-word-button" onClick={() => saveCustomWords(customWords.filter((_, wordIndex) => wordIndex !== index))} type="button">×</button>
            </div>
          ))}
          {activeCategory !== "Custom" && categories[activeCategory].map((word) => <button className={`word-card ${word.color}`} key={word.label} onClick={() => addWord(word)}><span className="word-icon">{word.icon}</span><span>{word.label}</span><span className="card-sound">)))</span></button>)}
        </div>
      </section>
    </main>
  );
}
