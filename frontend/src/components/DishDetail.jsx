import { useState } from "react";

const TABS = [
  ["ingredients", "Ingredients"],
  ["preparation", "How it is made"],
  ["good_to_know", "Good to know"],
];

export default function DishDetail({ dish }) {
  const [tab, setTab] = useState("ingredients");
  if (!dish) return null;

  return (
    <section className="detail">
      <p className="detail-summary">{dish.summary}</p>

      <div className="tabs" role="tablist">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? "tab is-on" : "tab"}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "ingredients" && (
        <ul className="chips">
          {dish.ingredients.map((item) => <li key={item}>{item}</li>)}
        </ul>
      )}

      {tab === "preparation" && (
        <ol className="steps">
          {dish.preparation.map((step) => <li key={step}>{step}</li>)}
        </ol>
      )}

      {tab === "good_to_know" && (
        <ul className="notes">
          {dish.good_to_know.map((note) => <li key={note}>{note}</li>)}
        </ul>
      )}

      {dish.serve_with && <p className="serve">Usually served with {dish.serve_with.toLowerCase()}.</p>}
    </section>
  );
}
